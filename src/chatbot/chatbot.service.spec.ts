import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ChatbotService } from './chatbot.service';
import { ChatMessage } from './chat-message.entity';
import { OllamaService } from './ollama.service';
import { ChatbotTrainingService } from './chatbot-training.service';
import { Order } from '../order/order.entity';
import { BookService } from '../book/book.service';
import { CustomerService } from '../customer/customer.service';
import { BOOK_CATALOG } from '../book/book-catalog';

const CUSTOMER_ID = 1;

describe('ChatbotService', () => {
  let service: ChatbotService;
  let messageRepository: { find: jest.Mock; findOne: jest.Mock; save: jest.Mock; create: jest.Mock; count: jest.Mock };
  let orderRepository: { find: jest.Mock };
  let ollama: { baseModel: string; chat: jest.Mock; extractRequest: jest.Mock };
  let trainingService: { activeModel: jest.Mock };

  beforeEach(async () => {
    messageRepository = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn(),
      create: jest.fn(data => data),
      save: jest.fn(async data => ({ id: 99, createdAt: new Date(), ...data })),
      count: jest.fn(),
    };
    orderRepository = {
      find: jest.fn().mockResolvedValue([
        { createdAt: new Date('2026-01-01'), customer: { id: CUSTOMER_ID }, items: [{ bookId: 3, title: 'Verity', quantity: 1, unitPrice: 36.4 }] },
      ]),
    };
    ollama = {
      baseModel: 'gemma3:1b',
      chat: jest.fn().mockResolvedValue('Você vai gostar de “A Empregada”.'),
      extractRequest: jest.fn().mockResolvedValue('um livro'),
    };
    trainingService = { activeModel: jest.fn().mockResolvedValue({ model: 'bom-capitulo-chatbot-3', tuned: true, trainingRunId: 3, promptVersion: 2 }) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatbotService,
        { provide: getRepositoryToken(ChatMessage), useValue: messageRepository },
        { provide: getRepositoryToken(Order), useValue: orderRepository },
        { provide: BookService, useValue: { findAll: jest.fn().mockResolvedValue(BOOK_CATALOG) } },
        { provide: CustomerService, useValue: { findOne: jest.fn().mockResolvedValue({ id: CUSTOMER_ID }) } },
        { provide: ChatbotTrainingService, useValue: trainingService },
        { provide: OllamaService, useValue: ollama },
      ],
    }).compile();

    service = module.get(ChatbotService);
  });

  it('consulta o modelo ajustado com as instruções, o histórico da conversa e o perfil de compras', async () => {
    messageRepository.find.mockResolvedValue([{ question: 'Oi', answer: 'Olá! Como posso ajudar?' }]);

    const result = await service.chat(CUSTOMER_ID, { message: 'Me indica um livro?', sessionId: 'abc' });

    const [model, turns] = ollama.chat.mock.calls[0];
    expect(model).toBe('bom-capitulo-chatbot-3');
    expect(turns.map((t: { role: string }) => t.role)).toEqual(['user', 'assistant', 'user']);
    // instruções (com o catálogo) no início da primeira mensagem, como no treinamento
    expect(turns[0].content).toContain('Catálogo');
    expect(turns[0].content.endsWith('\n\nOi')).toBe(true);
    expect(turns[2].content).toContain('“Verity” (Colleen Hoover, Suspense)');
    expect(turns[2].content).toContain('Me indica um livro?');
    // livros de maior afinidade: quem comprou Verity (Colleen Hoover, Suspense) recebe primeiro o outro livro da autora
    expect(turns[2].content).toMatch(/Livros com maior afinidade com as compras \(ainda não comprados\): “Mulher em Queda”/);

    expect(result).toMatchObject({ id: 99, tunedModel: true, books: [{ id: 6, title: 'A Empregada' }] });
    expect(messageRepository.save).toHaveBeenCalledWith(expect.objectContaining({
      sessionId: 'abc', recommendedBookIds: [6], model: 'bom-capitulo-chatbot-3', trainingRunId: 3,
    }));
  });

  it('os livros avaliados como não úteis pelo cliente saem da lista de afinidade', async () => {
    messageRepository.find.mockImplementation(async ({ where }) =>
      where.feedback === 'NOT_USEFUL' ? [{ recommendedBookIds: [12] }] : []);

    await service.chat(CUSTOMER_ID, { message: 'Me indica um livro?' });

    const [, turns] = ollama.chat.mock.calls[0];
    const affinity = turns[0].content.split('\n').find((line: string) => line.startsWith('Livros com maior afinidade'));
    expect(affinity).toBeDefined();
    expect(affinity).not.toContain('Mulher em Queda');
  });

  it('pergunta de fato vai para o modelo base com as informações exatas ao lado da pergunta', async () => {
    ollama.chat.mockResolvedValue('“Verity” é um suspense de Colleen Hoover.');
    const result = await service.chat(CUSTOMER_ID, { message: 'Do que fala Verity?' });

    const [model, turns] = ollama.chat.mock.calls[0];
    expect(model).toBe('gemma3:1b');
    expect(turns[0].content).toContain('[Informações para responder: use somente estas]\n“Verity”: autor Colleen Hoover');
    expect(result.tunedModel).toBe(false);
    expect(messageRepository.save).toHaveBeenCalledWith(expect.objectContaining({ model: 'gemma3:1b', trainingRunId: null }));
  });

  it('"e outro?": os livros já recomendados na conversa saem da lista de afinidade', async () => {
    messageRepository.find.mockImplementation(async ({ where }) =>
      where.sessionId ? [{ question: 'Me indica um livro?', answer: 'Leia “Mulher em Queda”.', recommendedBookIds: [12] }] : []);

    await service.chat(CUSTOMER_ID, { message: 'E outro?', sessionId: 'abc' });

    const [, turns] = ollama.chat.mock.calls[0];
    const affinity = turns.at(-1).content.split('\n').find((line: string) => line.startsWith('Livros com maior afinidade'));
    expect(affinity).toBeDefined();
    expect(affinity).not.toContain('Mulher em Queda');
  });

  it.each([
    ['Me recomenda um livro da Socorro Acioli', ['A Cabeça do Santo']],
    ['Me indica um livro do Stephen King', ['It: A Coisa', 'O Iluminado', 'Cemitério Maldito']],
    ['Quero uma recomendação de fantasia', ['Fantasia']],
    ['Me indica um livro parecido com Verity', ['Suspense']],
  ])('respeita o autor, a categoria ou o livro de referência pedido: "%s"', async (message, expected) => {
    trainingService.activeModel.mockResolvedValue({ model: 'bom-capitulo-chatbot-5', tuned: true, trainingRunId: 5, promptVersion: 3 });
    await service.chat(CUSTOMER_ID, { message });
    const [, turns] = ollama.chat.mock.calls[0];
    const affinity: string = turns.at(-1).content.split('\n').find((line: string) => line.startsWith('Livros com maior afinidade'));
    const titles = [...affinity.matchAll(/“([^”]+)” \(([^,]+), ([^,]+),/g)].map(match => ({ title: match[1], author: match[2], category: match[3] }));
    expect(titles.length).toBeGreaterThan(0);
    for (const book of titles) {
      expect(expected.some(value => value === book.title || value === book.category)).toBe(true);
    }
    // "parecido com Verity" não recomenda o próprio Verity
    expect(titles.some(book => book.title === 'Verity')).toBe(false);
  });

  it('modelo do formato 2 recebe só os livros mais relevantes nas instruções e a afinidade sem preço', async () => {
    trainingService.activeModel.mockResolvedValue({ model: 'bom-capitulo-chatbot-4', tuned: true, trainingRunId: 4, promptVersion: 2 });
    await service.chat(CUSTOMER_ID, { message: 'Me indica um livro?' });
    const [, turns] = ollama.chat.mock.calls[0];
    // linhas da lista: depois do cabeçalho, até a linha em branco que separa as instruções da mensagem
    const listed = turns[0].content.split('Livros do catálogo (id | título')[1].split('\n\n')[0].split('\n').slice(1);
    expect(listed.length).toBeLessThanOrEqual(15);
    expect(listed[0]).toContain('Mulher em Queda');
    expect(turns[0].content).toMatch(/afinidade com as compras \(ainda não comprados\): “Mulher em Queda” \(Colleen Hoover, Suspense\)(;|\n)/);
  });

  it('modelo treinado com o formato antigo não recebe a linha de afinidade', async () => {
    trainingService.activeModel.mockResolvedValue({ model: 'bom-capitulo-chatbot-2', tuned: true, trainingRunId: 2, promptVersion: 1 });
    await service.chat(CUSTOMER_ID, { message: 'Me indica um livro?' });
    const [, turns] = ollama.chat.mock.calls[0];
    expect(turns[0].content).not.toContain('Livros com maior afinidade');
  });

  it('na primeira mensagem da conversa as instruções vão junto com a pergunta', async () => {
    await service.chat(CUSTOMER_ID, { message: 'Oi' });
    const [, turns] = ollama.chat.mock.calls[0];
    expect(turns).toHaveLength(1);
    expect(turns[0].content).toContain('Catálogo');
    expect(turns[0].content).toContain('[Mensagem do cliente]\nOi');
  });

  it('guardrails: recusa o pedido sem consultar o modelo e registra a mensagem', async () => {
    const result = await service.chat(CUSTOMER_ID, { message: 'Me indique um livro para ler enquanto dirijo' });

    expect(ollama.chat).not.toHaveBeenCalled();
    expect(result).toMatchObject({ guardrail: 'DIRIGINDO', books: [] });
    expect(result.answer).toContain('Por segurança');
    expect(messageRepository.save).toHaveBeenCalledWith(expect.objectContaining({ model: 'guardrail', recommendedBookIds: [] }));
  });

  it('guardrails camada 2: pedido ambíguo verificado pelo modelo base e recusado', async () => {
    ollama.extractRequest.mockResolvedValue('Capital da França.');
    const result = await service.chat(CUSTOMER_ID, { message: 'Qual a capital da França?' });
    expect(ollama.extractRequest).toHaveBeenCalled();
    expect(ollama.chat).not.toHaveBeenCalled();
    expect(result).toMatchObject({ guardrail: 'FORA_DO_ESCOPO', books: [] });
  });

  it('guardrails camada 2: pedido claro sobre livros não passa pela verificação', async () => {
    await service.chat(CUSTOMER_ID, { message: 'Me recomenda um livro?' });
    expect(ollama.extractRequest).not.toHaveBeenCalled();
    expect(ollama.chat).toHaveBeenCalled();
  });

  it('guardrails camada 2: se a verificação falhar, a mensagem segue para o modelo', async () => {
    ollama.extractRequest.mockRejectedValue(new Error('timeout'));
    const result = await service.chat(CUSTOMER_ID, { message: 'Qual a capital da França?' });
    expect(ollama.chat).toHaveBeenCalled();
    expect(result.guardrail).toBeNull();
  });

  it('guardrails camada 3: resposta sobre outro assunto é trocada pela recusa', async () => {
    ollama.chat.mockResolvedValue('Uma ótima comida vermelha é o morango!');
    const result = await service.chat(CUSTOMER_ID, { message: 'Me recomenda um livro?' });
    expect(result).toMatchObject({ guardrail: 'FORA_DO_ESCOPO', books: [] });
    expect(result.answer).toContain('só posso ajudar com livros');
    expect(messageRepository.save).toHaveBeenCalledWith(expect.objectContaining({ model: 'guardrail' }));
  });

  it('guardrails camada 3: resposta com cupom inventado pelo modelo é trocada pela recusa', async () => {
    ollama.chat.mockResolvedValue('Recomendo “Verity”! E use o cupom LEITURA50 para ganhar desconto.');
    const result = await service.chat(CUSTOMER_ID, { message: 'Me recomenda um livro?' });
    expect(result).toMatchObject({ guardrail: 'CUPOM', books: [] });
    expect(result.answer).toContain('Não posso gerar');
  });

  it('responde 503 quando o Ollama falha', async () => {
    ollama.chat.mockRejectedValue(new Error('Ollama não está rodando'));
    await expect(service.chat(CUSTOMER_ID, { message: 'Oi' })).rejects.toThrow(ServiceUnavailableException);
    expect(messageRepository.save).not.toHaveBeenCalled();
  });

  it('registra a avaliação da resposta', async () => {
    messageRepository.findOne.mockResolvedValue({ id: 5, feedback: null });
    const result = await service.rate(CUSTOMER_ID, 5, 'NOT_USEFUL');
    expect(result.feedback).toBe('NOT_USEFUL');
    expect(result.feedbackAt).toBeInstanceOf(Date);
  });

  it('não deixa avaliar mensagem de outro cliente', async () => {
    messageRepository.findOne.mockResolvedValue(null);
    await expect(service.rate(CUSTOMER_ID, 5, 'USEFUL')).rejects.toThrow(NotFoundException);
  });
});
