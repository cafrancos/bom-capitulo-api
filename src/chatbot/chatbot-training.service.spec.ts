import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { tmpdir } from 'os';
import { join } from 'path';
import { ChatbotTrainingService } from './chatbot-training.service';
import { TrainingRun } from './training-run.entity';
import { ChatMessage } from './chat-message.entity';
import { OllamaService } from './ollama.service';
import { KaggleService } from './kaggle.service';
import { buildTrainingScript } from './kaggle-training-script';
import { Order } from '../order/order.entity';
import { BookService } from '../book/book.service';
import { SettingsService } from '../settings/settings.service';
import { BOOK_CATALOG } from '../book/book-catalog';

const MINUTE = 60_000;

function runningRun(overrides: Partial<TrainingRun> = {}): TrainingRun {
  return {
    id: 7, status: 'RUNNING', trigger: 'MANUAL', baseModel: 'unsloth/gemma-3-1b-it',
    jobName: 'carla/bom-capitulo-chatbot-treino', jobUrl: 'https://www.kaggle.com/code/carla/bom-capitulo-chatbot-treino',
    datasetPath: null, tunedModel: null, metrics: null, dataCutoff: new Date(), ordersUsed: 10, feedbackUsed: 5,
    trainingExamples: 100, validationExamples: 10, salesExamples: 60, feedbackExamples: 20, catalogExamples: 30, guardrailExamples: 21, promptVersion: 2,
    error: null, createdAt: new Date(Date.now() - 20 * MINUTE), finishedAt: null,
    ...overrides,
  };
}

describe('ChatbotTrainingService (ajuste fino no Kaggle e modelo no Ollama)', () => {
  let service: ChatbotTrainingService;
  let runRepository: { find: jest.Mock; findOne: jest.Mock; save: jest.Mock; create: jest.Mock; exists: jest.Mock };
  let kaggle: {
    unavailableReason: string | null; kernelId: string; kernelUrl: string; baseModel: string;
    push: jest.Mock; state: jest.Mock; downloadMetrics: jest.Mock; downloadModel: jest.Mock;
  };
  let ollama: { baseModel: string; importTunedModel: jest.Mock; health: jest.Mock };

  beforeEach(async () => {
    runRepository = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn(data => data),
      save: jest.fn(async data => ({ id: 7, createdAt: new Date(), ...data })),
      exists: jest.fn().mockResolvedValue(false),
    };
    kaggle = {
      unavailableReason: null, kernelId: 'carla/bom-capitulo-chatbot-treino',
      kernelUrl: 'https://www.kaggle.com/code/carla/bom-capitulo-chatbot-treino', baseModel: 'unsloth/gemma-3-1b-it',
      push: jest.fn(), state: jest.fn(), downloadMetrics: jest.fn(), downloadModel: jest.fn(),
    };
    ollama = { baseModel: 'gemma3:1b', importTunedModel: jest.fn(), health: jest.fn().mockResolvedValue({ running: false, baseModelInstalled: false, models: [] }) };

    const sale = (bookId: number, day: number) => ({
      createdAt: new Date(Date.UTC(2026, 0, day)), customer: { id: day % 3 },
      items: [{ bookId, title: 'x', quantity: 1, unitPrice: 10 }],
    });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatbotTrainingService,
        { provide: getRepositoryToken(TrainingRun), useValue: runRepository },
        { provide: getRepositoryToken(Order), useValue: { find: jest.fn().mockResolvedValue([3, 6, 5, 7, 10, 9, 11, 1, 2].map((id, i) => sale(id, i + 1))), count: jest.fn() } },
        { provide: getRepositoryToken(ChatMessage), useValue: { find: jest.fn().mockResolvedValue([]), count: jest.fn() } },
        { provide: BookService, useValue: { findAll: jest.fn().mockResolvedValue(BOOK_CATALOG) } },
        { provide: SettingsService, useValue: { getNumber: jest.fn().mockResolvedValue(20) } },
        { provide: OllamaService, useValue: ollama },
        { provide: KaggleService, useValue: kaggle },
        { provide: ConfigService, useValue: { get: (key: string) => (key === 'CHATBOT_MODELS_DIR' ? join(tmpdir(), 'bom-capitulo-teste-modelos') : undefined) } },
      ],
    }).compile();

    service = module.get(ChatbotTrainingService);
  });

  it('usa o modelo base até existir um modelo ajustado', async () => {
    expect(await service.activeModel()).toEqual({ model: 'gemma3:1b', tuned: false, trainingRunId: null, promptVersion: 3 });
    runRepository.find.mockResolvedValue([{ id: 4, tunedModel: 'bom-capitulo-chatbot-4', promptVersion: 1 }]);
    expect(await service.activeModel()).toEqual({ model: 'bom-capitulo-chatbot-4', tuned: true, trainingRunId: 4, promptVersion: 1 });
  });

  it('usa o modelo ajustado mais recente instalado no Ollama, ou o modelo base se nenhum estiver instalado', async () => {
    runRepository.find.mockResolvedValue([
      { id: 6, tunedModel: 'bom-capitulo-chatbot-6', promptVersion: 3 },
      { id: 5, tunedModel: 'bom-capitulo-chatbot-5', promptVersion: 3 },
    ]);
    ollama.health.mockResolvedValue({ running: true, baseModelInstalled: true, models: ['gemma3:1b', 'bom-capitulo-chatbot-5:latest'] });
    expect(await service.activeModel()).toMatchObject({ model: 'bom-capitulo-chatbot-5', trainingRunId: 5 });
    ollama.health.mockResolvedValue({ running: true, baseModelInstalled: true, models: ['gemma3:1b'] });
    expect(await service.activeModel()).toMatchObject({ model: 'gemma3:1b', tuned: false });
  });

  it('não inicia o ajuste fino sem o Kaggle configurado', async () => {
    kaggle.unavailableReason = 'Configure KAGGLE_USERNAME';
    await expect(service.start('MANUAL')).rejects.toThrow(ServiceUnavailableException);
  });

  it('envia o dataset ao Kaggle e registra o notebook do treinamento', async () => {
    const run = await service.start('MANUAL');
    expect(kaggle.push).toHaveBeenCalledWith(7, expect.objectContaining({ systemInstruction: expect.stringContaining('Catálogo') }), expect.any(String));
    expect(run).toMatchObject({ status: 'RUNNING', jobName: kaggle.kernelId, jobUrl: kaggle.kernelUrl });
  });

  it('marca como falho quando o envio ao Kaggle dá erro', async () => {
    kaggle.push.mockRejectedValue(new Error('Kaggle CLI não encontrada'));
    const run = await service.start('MANUAL');
    expect(run.status).toBe('FAILED');
    expect(run.error).toContain('Kaggle CLI não encontrada');
  });

  it('logo após o envio não consulta o status (pode ainda ser o da execução anterior)', async () => {
    runRepository.find.mockResolvedValue([runningRun({ createdAt: new Date(Date.now() - MINUTE) })]);
    await service.refreshRunning();
    expect(kaggle.state).not.toHaveBeenCalled();
  });

  it('ao concluir, baixa o modelo deste treinamento e o importa no Ollama', async () => {
    const run = runningRun();
    runRepository.find.mockResolvedValue([run]);
    kaggle.state.mockResolvedValue({ state: 'COMPLETE', raw: 'complete' });
    kaggle.downloadMetrics.mockResolvedValue({ runId: 7, trainLoss: 0.8, validationLoss: 0.9 });

    await service.refreshRunning();

    expect(kaggle.downloadModel).toHaveBeenCalled();
    expect(ollama.importTunedModel).toHaveBeenCalledWith('bom-capitulo-chatbot-7', expect.any(String), 'bom-capitulo-chatbot.gguf');
    expect(run).toMatchObject({ status: 'SUCCEEDED', tunedModel: 'bom-capitulo-chatbot-7', metrics: { trainLoss: 0.8 } });
  });

  it('ignora a saída de outro treinamento (não baixa o modelo e continua aguardando)', async () => {
    const run = runningRun();
    runRepository.find.mockResolvedValue([run]);
    kaggle.state.mockResolvedValue({ state: 'COMPLETE', raw: 'complete' });
    kaggle.downloadMetrics.mockResolvedValue({ runId: 6 });

    await service.refreshRunning();

    expect(kaggle.downloadModel).not.toHaveBeenCalled();
    expect(run.status).toBe('RUNNING');
  });

  it('marca como falho com o link do log quando o notebook falha no Kaggle', async () => {
    const run = runningRun();
    runRepository.find.mockResolvedValue([run]);
    kaggle.state.mockResolvedValue({ state: 'FAILED', raw: 'has status "error"' });

    await service.refreshRunning();

    expect(run.status).toBe('FAILED');
    expect(run.error).toContain(run.jobUrl);
  });
});

describe('Script de treinamento do Kaggle', () => {
  it('leva o número do treinamento, o modelo base e os dados embutidos', () => {
    const script = buildTrainingScript({
      runId: 12, baseModel: 'unsloth/gemma-3-1b-it', epochs: 3, systemInstruction: 'Instruções',
      training: [['Oi “livro”', 'Olá!']], validation: [],
    });
    expect(script).toContain('RUN_ID = 12');
    expect(script).toContain('BASE_MODEL = "unsloth/gemma-3-1b-it"');
    const encoded = /b64decode\("([^"]+)"\)/.exec(script)![1];
    expect(JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'))).toEqual({
      system: 'Instruções', train: [['Oi “livro”', 'Olá!']], validation: [],
    });
  });
});
