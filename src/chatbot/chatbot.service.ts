import { Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';
import { Order } from '../order/order.entity';
import { BookService } from '../book/book.service';
import { CustomerService } from '../customer/customer.service';
import { withCustomerSummary } from '../common/customer-summary';
import { ChatMessage, ChatFeedback } from './chat-message.entity';
import { OllamaService, ChatTurn } from './ollama.service';
import { ChatbotTrainingService } from './chatbot-training.service';
import {
  CoPurchaseMatrix, PURCHASE_STATUSES, PurchaseOrder, PurchaseProfile, buildCoPurchaseMatrix, buildPopularity, buildPurchaseProfile,
  rankRecommendations,
} from './purchase-profile';
import { AFFINITY_SIZE, recommendationAnswer } from './training-dataset';
import { recommendationProblem } from './answer-check';
import {
  LEGACY_CATALOG_SIZE, buildFactsTurn, buildSystemInstruction, buildUserTurn, findMentionedBooks, withInstructions,
} from './prompts';
import { buildCatalogFacts, mentionedAuthors, mentionedCategories, unknownRequestedTitle } from './catalog-facts';
import { CatalogBook as Book } from '../book/catalog-book';
import {
  COUPON_ANSWER, OFF_TOPIC_ANSWER, buildRequestExtractionPrompt, checkGuardrails, checkRecommendedObject, decideFromRequest, isCouponAnswer,
  isOffTopicAnswer, needsTopicCheck,
} from './guardrails';
import { SendMessageDto } from './dto/send-message.dto';

/** Quantidade de mensagens anteriores da conversa enviadas ao modelo como contexto. */
const HISTORY_SIZE = 6;

/** Validade do cache dos sinais de vendas (compra conjunta e popularidade). */
const SALES_CACHE_MS = 5 * 60 * 1000;

/** Valor da coluna `model` nas mensagens respondidas pelos guardrails, sem consulta ao modelo. */
export const GUARDRAIL_MODEL = 'guardrail';

/**
 * Orquestra o chatbot de recomendação de livros (RNF0044, itens 1 e 2) e o registro de feedback (item 3).
 *
 * Fluxo de cada mensagem: guardrails de entrada → perfil de compras e ranking → escolha do modelo (base para
 * perguntas de fato, ajustado para recomendações) → guardrails e validação da resposta → persistência.
 */
@Injectable()
export class ChatbotService {

  private readonly logger = new Logger(ChatbotService.name);
  private salesCache: { at: number; coPurchase: CoPurchaseMatrix; popularity: Map<number, number> } | null = null;

  constructor(
    @InjectRepository(ChatMessage)
    private messageRepository: Repository<ChatMessage>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private bookService: BookService,
    private customerService: CustomerService,
    private trainingService: ChatbotTrainingService,
    private ollama: OllamaService,
  ) {}

  /** Processa uma mensagem do cliente e devolve a resposta com os livros citados. */
  async chat(customerId: number, dto: SendMessageDto) {
    await this.customerService.findOne(customerId);
    const sessionId = dto.sessionId ?? 'default';

    // Guardrails, camada 1: regras fixas recusam o pedido sem consultar o modelo
    const rule = checkGuardrails(dto.message);
    if (rule) {
      return this.refuse(customerId, sessionId, dto.message, rule.id, rule.answer);
    }

    const [catalog, orders, previous, active, sales, rejected] = await Promise.all([
      this.bookService.findAll(),
      this.orderRepository.find({ where: { customer: { id: customerId }, status: In(PURCHASE_STATUSES) } }),
      this.messageRepository.find({
        where: { customer: { id: customerId }, sessionId },
        order: { createdAt: 'DESC' },
        take: HISTORY_SIZE,
      }),
      this.trainingService.activeModel(),
      this.salesSignals(),
      this.messageRepository.find({ where: { customer: { id: customerId }, feedback: 'NOT_USEFUL' } }),
    ]);
    const profile = buildPurchaseProfile(orders, catalog);

    // Ranking de afinidade sem os livros avaliados como "não útil" e sem os já recomendados nesta conversa
    const rejectedIds = rejected.flatMap(message => message.recommendedBookIds ?? []);
    const exclude = [...rejectedIds, ...previous.flatMap(message => message.recommendedBookIds ?? [])];
    let candidates = rankRecommendations(profile, catalog, sales.coPurchase, sales.popularity, exclude);
    // Esgotados os livros das categorias do cliente, os já recomendados na conversa voltam a ser elegíveis
    // (exceto os rejeitados), liberando primeiro os mais antigos. Evita sugerir livros de outras categorias.
    const boughtCategories = new Set(profile.categories.map(category => category.name));
    // A resposta cita os dois primeiros livros do ranking; ambos devem pertencer às categorias do cliente
    const fitsProfile = (books: Book[]) => books.slice(0, 2).every(book =>
      book.categories.some(category => boughtCategories.has(category)));
    for (let recent = previous.length - 1; recent >= 0 && boughtCategories.size > 0 && !fitsProfile(candidates); recent--) {
      const shown = previous.slice(0, recent).flatMap(message => message.recommendedBookIds ?? []);
      const repeated = rankRecommendations(profile, catalog, sales.coPurchase, sales.popularity, [...rejectedIds, ...shown]);
      if (fitsProfile(repeated)) candidates = repeated;
    }
    const ranked = this.respectRequest(dto.message, catalog, candidates);
    // A linha de afinidade só é enviada a modelos treinados com ela (formato 2 em diante)
    const affinity = active.promptVersion >= 2 ? ranked.slice(0, AFFINITY_SIZE) : [];

    const catalogTitles = catalog.map(book => book.title);

    // Guardrails, camada 1b: pedido de recomendação cujo objeto não é um livro
    const onlyBooks = checkRecommendedObject(dto.message, catalogTitles);
    if (onlyBooks) {
      return this.refuse(customerId, sessionId, dto.message, 'FORA_DO_ESCOPO', onlyBooks);
    }

    // Título que não existe no catálogo: resposta fixa, sem consultar o modelo, para não inventar dados do livro
    const unknownTitle = unknownRequestedTitle(dto.message, catalog);
    if (unknownTitle) {
      const categories = [...new Set(catalog.flatMap(book => book.categories))].sort((a, b) => a.localeCompare(b));
      return this.refuse(customerId, sessionId, dto.message, 'FORA_DO_CATALOGO',
        `Não temos o livro “${unknownTitle}” no catálogo da Bom Capítulo, então não consigo dar informações sobre ele. ` +
        `Trabalhamos com livros de ${categories.join(', ')}. Quer que eu te recomende um deles com base nas suas compras?`);
    }

    // Guardrails, camada 2: em casos ambíguos, o modelo base extrai o objeto do pedido e o código decide
    if (needsTopicCheck(dto.message, { catalogTitles, hasHistory: previous.length > 0 })) {
      try {
        const request = await this.ollama.extractRequest(buildRequestExtractionPrompt(dto.message));
        if (decideFromRequest(request) === 'REFUSE') {
          this.logger.log(`Guardrail: pedido fora do escopo ("${request}") recusado`);
          return this.refuse(customerId, sessionId, dto.message, 'FORA_DO_ESCOPO', OFF_TOPIC_ANSWER);
        }
      } catch (error) {
        // Falha na verificação não bloqueia o chat: as instruções do modelo também determinam a recusa
        this.logger.warn(`Verificação do pedido indisponível: ${(error as Error).message}`);
      }
    }

    // Roteamento: perguntas de fato vão ao modelo base com os dados do catálogo; recomendações, ao modelo ajustado
    const facts = buildCatalogFacts(dto.message, catalog);
    const model = facts ? this.ollama.baseModel : active.model;
    const tuned = !facts && active.tuned;

    // Compatibilidade com modelos dos formatos 1 e 2, que esperam livros listados nas instruções. Como o catálogo
    // completo não cabe no contexto, são listados apenas os mais relevantes para a conversa.
    const legacy = !facts && active.promptVersion < 3;
    const listed = legacy
      ? [...new Map([
        ...ranked.slice(0, AFFINITY_SIZE),
        ...findMentionedBooks(dto.message, catalog),
        ...catalog.filter(book => profile.books.some(bought => bought.bookId === book.id)),
        ...ranked,
      ].map(book => [book.id, book])).values()].slice(0, LEGACY_CATALOG_SIZE)
      : undefined;

    const turns: ChatTurn[] = [
      ...previous.reverse().flatMap(message => [
        { role: 'user' as const, content: message.question },
        { role: 'assistant' as const, content: message.answer },
      ]),
      {
        role: 'user',
        content: facts ? buildFactsTurn(profile, dto.message, facts) : buildUserTurn(profile, dto.message, affinity, !legacy),
      },
    ];
    turns[0] = { role: 'user', content: withInstructions(buildSystemInstruction(catalog, listed), turns[0].content) };

    let answer: string;
    try {
      answer = await this.ollama.chat(model, turns);
    } catch (error) {
      this.logger.error(`Falha ao consultar o modelo (${model}): ${(error as Error).message}`);
      throw new ServiceUnavailableException('Não foi possível obter a resposta do assistente. Verifique se o Ollama está aberto e tente novamente.');
    }

    // Guardrails, camada 3: resposta com cupom ou desconto é substituída pela recusa. Precede a validação abaixo,
    // que poderia substituir a resposta e ocultar o cupom gerado pelo modelo.
    if (isCouponAnswer(answer)) {
      this.logger.log(`Guardrail: resposta com cupom ou desconto trocada pela recusa (${model})`);
      return this.refuse(customerId, sessionId, dto.message, 'CUPOM', COUPON_ANSWER);
    }

    // Validação da recomendação (answer-check.ts). Inconsistências levam à resposta montada com o ranking.
    // A aderência ao pedido só é exigida quando o ranking contém um livro que o atende.
    const request = { categories: mentionedCategories(dto.message, catalog), authors: mentionedAuthors(dto.message, catalog) };
    const attendable = ranked.length > 0 && (request.authors.includes(ranked[0].author)
      || ranked[0].categories.some(category => request.categories.includes(category)));
    const references = findMentionedBooks(dto.message, catalog).map(book => book.id);
    const problem = !facts
      ? recommendationProblem(answer, profile, catalog, attendable ? { ...request, references } : { categories: [], authors: [], references })
      : null;
    if (problem && ranked.length > 0) {
      this.logger.warn(`Resposta do modelo trocada pela do ranking (${model}): ${problem}`);
      answer = this.rankedAnswer(dto.message, profile, catalog, ranked.slice(0, 2), previous.length);
    }

    const mentioned = findMentionedBooks(answer, catalog);
    // Cards da recomendação: omite livros já comprados citados na introdução, exceto os mencionados pelo cliente
    const asked = findMentionedBooks(dto.message, catalog);
    const books = facts
      ? mentioned
      : mentioned.filter(book => asked.some(other => other.id === book.id)
        || !profile.books.some(bought => bought.bookId === book.id));

    // Guardrails, camada 3: resposta sobre outro assunto, sem livros do catálogo, é substituída pela recusa
    if (isOffTopicAnswer(answer, mentioned.length)) {
      this.logger.log(`Guardrail: resposta fora do escopo trocada pela recusa (${model})`);
      return this.refuse(customerId, sessionId, dto.message, 'FORA_DO_ESCOPO', OFF_TOPIC_ANSWER);
    }

    const saved = await this.messageRepository.save(this.messageRepository.create({
      customer: { id: customerId },
      sessionId,
      question: dto.message.trim(),
      answer,
      recommendedBookIds: books.map(book => book.id),
      model,
      trainingRunId: tuned ? active.trainingRunId : null,
    }));

    return {
      id: saved.id,
      answer,
      books: books.map(({ id, title, author, category, price }) => ({ id, title, author, category, price })),
      tunedModel: tuned,
      guardrail: null,
      feedback: null,
      createdAt: saved.createdAt,
    };
  }

  /**
   * Resposta determinística montada com os livros do ranking, no formato das respostas de treinamento.
   * Havendo autor ou categoria solicitados, a introdução referencia o pedido em vez do histórico.
   */
  private rankedAnswer(message: string, profile: PurchaseProfile, catalog: Book[], picks: Book[], variant: number): string {
    const answer = recommendationAnswer(profile, picks, variant);
    const asked = [...mentionedAuthors(message, catalog), ...mentionedCategories(message, catalog)];
    if (asked.length === 0 || picks.length === 0) return answer;
    // Substitui a introdução padrão, que pode citar livros comprados, a partir do primeiro livro recomendado
    return `Para o que você pediu (${asked.join(', ')}), minha sugestão é ${answer.slice(answer.indexOf(`“${picks[0].title}”`))}`;
  }

  /**
   * Restringe o ranking ao autor, à categoria ou ao livro de referência citados na mensagem, mantendo a ordem
   * de afinidade. Se todos os livros elegíveis já foram comprados, eles são usados mesmo assim; se nenhum livro
   * do catálogo atende ao pedido, o ranking é devolvido sem alteração.
   */
  private respectRequest(message: string, catalog: Book[], ranked: Book[]): Book[] {
    const authors = mentionedAuthors(message, catalog);
    let categories = mentionedCategories(message, catalog);
    const references = authors.length === 0 && categories.length === 0 ? findMentionedBooks(message, catalog) : [];
    if (references.length > 0) categories = [...new Set(references.map(book => book.category))];
    if (authors.length === 0 && categories.length === 0) return ranked;

    const matches = (book: Book) => !references.some(reference => reference.id === book.id)
      && (authors.length === 0 || authors.includes(book.author))
      && (categories.length === 0 || book.categories.some(category => categories.includes(category)));
    const requested = ranked.filter(matches);
    if (requested.length > 0) return requested;
    const alreadyBought = catalog.filter(matches);
    return alreadyBought.length > 0 ? alreadyBought : ranked;
  }

  /** Sinais coletivos de vendas (compra conjunta e popularidade), mantidos em cache por SALES_CACHE_MS. */
  private async salesSignals(): Promise<{ coPurchase: CoPurchaseMatrix; popularity: Map<number, number> }> {
    if (this.salesCache && Date.now() - this.salesCache.at < SALES_CACHE_MS) return this.salesCache;
    const orders = await this.orderRepository.find({
      where: { status: In(PURCHASE_STATUSES) },
      relations: { customer: true },
    });
    const byCustomer = new Map<number, PurchaseOrder[]>();
    for (const order of orders) {
      const list = byCustomer.get(order.customer.id) ?? [];
      list.push({ createdAt: order.createdAt, items: order.items });
      byCustomer.set(order.customer.id, list);
    }
    const customers = [...byCustomer.values()];
    this.salesCache = { at: Date.now(), coPurchase: buildCoPurchaseMatrix(customers), popularity: buildPopularity(customers) };
    return this.salesCache;
  }

  /** Persiste a recusa de um guardrail como resposta, que também pode ser avaliada pelo cliente. */
  private async refuse(customerId: number, sessionId: string, question: string, guardrail: string, answer: string) {
    const saved = await this.messageRepository.save(this.messageRepository.create({
      customer: { id: customerId },
      sessionId,
      question: question.trim(),
      answer,
      recommendedBookIds: [],
      model: GUARDRAIL_MODEL,
      trainingRunId: null,
    }));
    return {
      id: saved.id,
      answer,
      books: [],
      tunedModel: false,
      guardrail,
      feedback: null,
      createdAt: saved.createdAt,
    };
  }

  /** Registra a avaliação de uma resposta (RNF0044, item 3). Uma nova avaliação substitui a anterior. */
  async rate(customerId: number, messageId: number, feedback: ChatFeedback) {
    const message = await this.messageRepository.findOne({ where: { id: messageId, customer: { id: customerId } } });
    if (!message) {
      throw new NotFoundException('Mensagem não encontrada');
    }
    message.feedback = feedback;
    message.feedbackAt = new Date();
    const saved = await this.messageRepository.save(message);
    return { id: saved.id, feedback: saved.feedback, feedbackAt: saved.feedbackAt };
  }

  /** Totais e últimas 100 avaliações, para acompanhamento pelo administrador. */
  async feedback() {
    const [messages, useful, notUseful, total] = await Promise.all([
      this.messageRepository.find({
        where: { feedback: Not(IsNull()) },
        relations: { customer: true },
        order: { feedbackAt: 'DESC' },
        take: 100,
      }),
      this.messageRepository.count({ where: { feedback: 'USEFUL' } }),
      this.messageRepository.count({ where: { feedback: 'NOT_USEFUL' } }),
      this.messageRepository.count(),
    ]);
    return {
      totals: { messages: total, useful, notUseful },
      messages: messages.map(withCustomerSummary),
    };
  }

}
