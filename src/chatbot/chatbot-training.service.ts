import { BadRequestException, ConflictException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, MoreThan, Not, Repository } from 'typeorm';
import { mkdir, writeFile } from 'fs/promises';
import { join, resolve } from 'path';
import { Order } from '../order/order.entity';
import { BookService } from '../book/book.service';
import { SettingsService } from '../settings/settings.service';
import { ChatMessage } from './chat-message.entity';
import { TrainingRun, TrainingTrigger } from './training-run.entity';
import { OllamaService } from './ollama.service';
import { KaggleService } from './kaggle.service';
import { TUNED_GGUF_FILE } from './kaggle-training-script';
import { PROMPT_VERSION } from './prompts';
import { PURCHASE_STATUSES } from './purchase-profile';
import { CustomerPurchases, TrainingDataset, buildTrainingDataset, toJsonl } from './training-dataset';

/** Quantidade mínima de exemplos para iniciar um ajuste fino. */
export const MIN_TRAINING_EXAMPLES = 20;

/** Intervalo de espera do retreino automático após uma falha. */
const AUTO_RETRY_AFTER_FAILURE_MS = 30 * 60 * 1000;

/** Período após o envio em que o status do Kaggle é ignorado, pois ainda pode refletir a execução anterior. */
const STATUS_GRACE_MS = 3 * 60 * 1000;

/** Tempo máximo de execução; ultrapassado sem resultado, o treinamento é marcado como falho. */
const RUN_TIMEOUT_MS = 6 * 60 * 60 * 1000;

export interface ActiveModel {
  model: string;
  tuned: boolean;
  trainingRunId: number | null;
  /** Formato de prompt do modelo; o modelo base utiliza o formato atual. */
  promptVersion: number;
}

/**
 * Ajuste fino contínuo do chatbot com dados de vendas e feedback (RNF0044, item 3).
 *
 * Gera o dataset, submete o treinamento ao Kaggle (GPU), acompanha a execução e importa o modelo resultante
 * no Ollama. Também decide o retreino automático com base no volume de dados novos.
 */
@Injectable()
export class ChatbotTrainingService {

  private readonly logger = new Logger(ChatbotTrainingService.name);
  private readonly modelsDir: string;

  constructor(
    @InjectRepository(TrainingRun)
    private runRepository: Repository<TrainingRun>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(ChatMessage)
    private messageRepository: Repository<ChatMessage>,
    private bookService: BookService,
    private settingsService: SettingsService,
    private ollama: OllamaService,
    private kaggle: KaggleService,
    config: ConfigService,
  ) {
    this.modelsDir = resolve(config.get<string>('CHATBOT_MODELS_DIR') ?? 'chatbot-models');
  }

  /** Modelo em uso: o último ajuste concluído com sucesso ou, na ausência dele, o modelo base. */
  async activeModel(): Promise<ActiveModel> {
    const runs = await this.runRepository.find({
      where: { status: 'SUCCEEDED', tunedModel: Not(IsNull()) },
      order: { finishedAt: 'DESC' },
    });
    // Em uma instalação nova, o banco pode registrar modelos que não foram importados no Ollama local:
    // usa o mais recente instalado. Com o Ollama indisponível, mantém o mais recente registrado.
    const { running, models } = runs.length > 0 ? await this.ollama.health() : { running: false, models: [] as string[] };
    const installed = (name: string) => models.includes(name.includes(':') ? name : `${name}:latest`);
    const run = running ? runs.find(item => installed(item.tunedModel!)) : runs[0];
    return run?.tunedModel
      ? { model: run.tunedModel, tuned: true, trainingRunId: run.id, promptVersion: run.promptVersion }
      : { model: this.ollama.baseModel, tuned: false, trainingRunId: null, promptVersion: PROMPT_VERSION };
  }

  /** Monta o dataset com todas as vendas e avaliações registradas. */
  async buildDataset(): Promise<TrainingDataset> {
    const [catalog, orders, rated] = await Promise.all([
      this.bookService.findAll(),
      this.orderRepository.find({
        where: { status: In(PURCHASE_STATUSES) },
        relations: { customer: true },
        order: { createdAt: 'ASC' },
      }),
      this.messageRepository.find({
        where: { feedback: Not(IsNull()) },
        relations: { customer: true },
        order: { createdAt: 'ASC' },
      }),
    ]);

    const byCustomer = new Map<number, CustomerPurchases>();
    for (const order of orders) {
      const entry = byCustomer.get(order.customer.id) ?? { customerId: order.customer.id, orders: [] };
      entry.orders.push({ createdAt: order.createdAt, items: order.items });
      byCustomer.set(order.customer.id, entry);
    }

    return buildTrainingDataset({
      catalog,
      customers: [...byCustomer.values()],
      feedback: rated.map(message => ({
        customerId: message.customer.id,
        question: message.question,
        answer: message.answer,
        recommendedBookIds: message.recommendedBookIds,
        feedback: message.feedback!,
        createdAt: message.createdAt,
      })),
    });
  }

  /** Situação do ajuste fino para o painel administrativo. */
  async status() {
    const [active, runs, pending, threshold, ollama] = await Promise.all([
      this.activeModel(),
      this.runRepository.find({ order: { createdAt: 'DESC' }, take: 20 }),
      this.pendingData(),
      this.settingsService.getNumber('chatbotRetrainMinNewData'),
      this.ollama.health(),
    ]);
    return {
      baseModel: this.ollama.baseModel,
      tuningBaseModel: this.kaggle.baseModel,
      activeModel: active,
      ollama,
      trainingUnavailableReason: this.kaggle.unavailableReason,
      kaggleUrl: this.kaggle.unavailableReason ? null : this.kaggle.kernelUrl,
      autoRetrain: this.autoRetrainEnabled,
      retrainThreshold: threshold,
      pendingData: pending,
      minTrainingExamples: MIN_TRAINING_EXAMPLES,
      runs,
    };
  }

  /** Vendas e avaliações registradas após o corte de dados do último ajuste fino. */
  async pendingData(): Promise<{ since: Date | null; orders: number; feedback: number; total: number }> {
    const last = await this.runRepository.findOne({
      where: { status: Not('FAILED') },
      order: { dataCutoff: 'DESC' },
    });
    const since = last?.dataCutoff ?? null;
    const [orders, feedback] = await Promise.all([
      this.orderRepository.count({
        where: { status: In(PURCHASE_STATUSES), ...(since ? { createdAt: MoreThan(since) } : {}) },
      }),
      this.messageRepository.count({
        where: since ? { feedbackAt: MoreThan(since) } : { feedback: Not(IsNull()) },
      }),
    ]);
    return { since, orders, feedback, total: orders + feedback };
  }

  get autoRetrainEnabled(): boolean {
    return process.env.CHATBOT_TRAINING_AUTO !== 'false' && this.kaggle.unavailableReason === null;
  }

  /** Gera o dataset e submete o script de ajuste fino ao Kaggle, que inicia a execução imediatamente. */
  async start(trigger: TrainingTrigger): Promise<TrainingRun> {
    const reason = this.kaggle.unavailableReason;
    if (reason) {
      throw new ServiceUnavailableException(reason);
    }
    if (await this.runRepository.exists({ where: { status: 'RUNNING' } })) {
      throw new ConflictException('Já existe um ajuste fino em andamento');
    }

    const dataCutoff = new Date();
    const dataset = await this.buildDataset();
    if (dataset.training.length < MIN_TRAINING_EXAMPLES) {
      throw new BadRequestException(
        `São necessários pelo menos ${MIN_TRAINING_EXAMPLES} exemplos para o ajuste fino; ` +
        `há ${dataset.training.length}. Registre mais vendas e avaliações no chat.`,
      );
    }

    const run = await this.runRepository.save(this.runRepository.create({
      status: 'RUNNING',
      trigger,
      baseModel: this.kaggle.baseModel,
      dataCutoff,
      ordersUsed: dataset.stats.ordersUsed,
      feedbackUsed: dataset.stats.feedbackUsed,
      trainingExamples: dataset.training.length,
      validationExamples: dataset.validation.length,
      salesExamples: dataset.stats.salesExamples,
      feedbackExamples: dataset.stats.feedbackExamples,
      catalogExamples: dataset.stats.catalogExamples,
      guardrailExamples: dataset.stats.guardrailExamples,
      promptVersion: PROMPT_VERSION,
    }));

    try {
      const folder = this.runFolder(run.id);
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, 'train.jsonl'), toJsonl(dataset.systemInstruction, dataset.training), 'utf8');
      await writeFile(join(folder, 'validation.jsonl'), toJsonl(dataset.systemInstruction, dataset.validation), 'utf8');
      run.datasetPath = folder;
      await this.kaggle.push(run.id, dataset, folder);
      run.jobName = this.kaggle.kernelId;
      run.jobUrl = this.kaggle.kernelUrl;
    } catch (error) {
      this.fail(run, `Treinamento não enviado ao Kaggle: ${(error as Error).message}`);
    }
    return this.runRepository.save(run);
  }

  /** Atualiza os treinamentos em andamento; ao concluir, baixa o modelo e o importa no Ollama. */
  async refreshRunning(): Promise<void> {
    const running = await this.runRepository.find({ where: { status: 'RUNNING', jobName: Not(IsNull()) } });
    for (const run of running) {
      const age = Date.now() - run.createdAt.getTime();
      if (age < STATUS_GRACE_MS) continue;
      try {
        const { state, raw } = await this.kaggle.state();
        if (state === 'FAILED') {
          this.fail(run, `O treinamento falhou no Kaggle (${raw}). Veja o log em ${run.jobUrl}`);
        } else if (state === 'COMPLETE') {
          await this.finish(run);
        } else if (age > RUN_TIMEOUT_MS) {
          this.fail(run, `O treinamento não terminou em ${RUN_TIMEOUT_MS / 3_600_000} horas. Veja o log em ${run.jobUrl}`);
        }
        await this.runRepository.save(run);
        if (run.status !== 'RUNNING') this.logger.log(`Ajuste fino #${run.id} terminou: ${run.status}`);
      } catch (error) {
        this.logger.warn(`Não foi possível acompanhar o ajuste fino #${run.id}: ${(error as Error).message}`);
      }
    }
  }

  private async finish(run: TrainingRun): Promise<void> {
    const folder = this.runFolder(run.id);
    await mkdir(folder, { recursive: true });
    const metrics = await this.kaggle.downloadMetrics(folder);
    // O metrics.json identifica o treinamento; saída de outra execução é ignorada
    if (metrics?.runId !== run.id) {
      if (Date.now() - run.createdAt.getTime() > RUN_TIMEOUT_MS) {
        this.fail(run, `O Kaggle não devolveu o modelo deste treinamento. Veja o log em ${run.jobUrl}`);
      }
      return;
    }
    await this.kaggle.downloadModel(folder);
    const name = `bom-capitulo-chatbot-${run.id}`;
    await this.ollama.importTunedModel(name, folder, TUNED_GGUF_FILE);
    run.status = 'SUCCEEDED';
    run.tunedModel = name;
    run.metrics = metrics;
    run.error = null;
    run.finishedAt = new Date();
  }

  private fail(run: TrainingRun, message: string) {
    this.logger.error(`Ajuste fino #${run.id}: ${message}`);
    run.status = 'FAILED';
    run.error = message;
    run.finishedAt = new Date();
  }

  private runFolder(runId: number): string {
    return join(this.modelsDir, `treinamento-${runId}`);
  }

  /** Inicia um ajuste fino automático quando os dados novos atingem o limite configurado. */
  async retrainIfNeeded(): Promise<TrainingRun | null> {
    if (!this.autoRetrainEnabled) return null;
    if (await this.runRepository.exists({ where: { status: 'RUNNING' } })) return null;

    // Após uma falha, aguarda o intervalo de espera para não repetir o erro a cada verificação
    const last = await this.runRepository.findOne({ where: {}, order: { createdAt: 'DESC' } });
    if (last?.status === 'FAILED' && Date.now() - last.createdAt.getTime() < AUTO_RETRY_AFTER_FAILURE_MS) return null;

    const [pending, threshold] = await Promise.all([
      this.pendingData(),
      this.settingsService.getNumber('chatbotRetrainMinNewData'),
    ]);
    if (pending.total < threshold) return null;
    try {
      return await this.start('AUTO');
    } catch (error) {
      this.logger.warn(`Ajuste fino automático não iniciado: ${(error as Error).message}`);
      return null;
    }
  }

}
