import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { promisify } from 'util';
import { TrainingDataset } from './training-dataset';
import { METRICS_FILE, TUNED_GGUF_FILE, buildTrainingScript } from './kaggle-training-script';

const run = promisify(execFile);

/** Notebook do Kaggle usado nos treinamentos; cada treinamento gera uma nova versão. */
const KERNEL_SLUG = 'bom-capitulo-chatbot-treino';
/** GPU NVIDIA T4: o Unsloth exige CUDA compute capability 7.0 ou superior. */
const ACCELERATOR = 'NvidiaTeslaT4';

export type KaggleRunState = 'RUNNING' | 'COMPLETE' | 'FAILED';

export interface TrainingMetrics {
  runId: number;
  baseModel: string;
  epochs: number;
  trainExamples: number;
  validationExamples: number;
  trainLoss: number;
  validationLoss?: number;
}

/**
 * Execução do ajuste fino no Kaggle Notebooks por meio da Kaggle CLI (`pip install kaggle`).
 * A autenticação é feita por `kaggle auth login` ou pela variável KAGGLE_API_TOKEN.
 */
@Injectable()
export class KaggleService {

  private readonly logger = new Logger(KaggleService.name);
  private readonly username?: string;
  private readonly cli: string;
  readonly baseModel: string;
  readonly epochs: number;

  constructor(config: ConfigService) {
    this.username = config.get<string>('KAGGLE_USERNAME');
    this.cli = config.get<string>('KAGGLE_CLI') ?? 'kaggle';
    this.baseModel = config.get<string>('CHATBOT_TUNING_BASE_MODEL') ?? 'unsloth/gemma-3-1b-it';
    this.epochs = Number(config.get<string>('CHATBOT_TUNING_EPOCHS') ?? 3);
  }

  get unavailableReason(): string | null {
    return this.username ? null : 'Configure KAGGLE_USERNAME com o seu usuário do Kaggle para fazer o ajuste fino';
  }

  get kernelId(): string {
    return `${this.username}/${KERNEL_SLUG}`;
  }

  get kernelUrl(): string {
    return `https://www.kaggle.com/code/${this.username}/${KERNEL_SLUG}`;
  }

  /** Gera o script com os dados embutidos e o submete ao Kaggle, que inicia a execução na GPU. */
  async push(runId: number, dataset: TrainingDataset, folder: string): Promise<void> {
    const kernelFolder = join(folder, 'kaggle');
    await mkdir(kernelFolder, { recursive: true });
    const pairs = (examples: TrainingDataset['training']) => examples.map(e => [e.user, e.assistant] as [string, string]);

    await writeFile(join(kernelFolder, 'train.py'), buildTrainingScript({
      runId,
      baseModel: this.baseModel,
      epochs: this.epochs,
      systemInstruction: dataset.systemInstruction,
      training: pairs(dataset.training),
      validation: pairs(dataset.validation),
    }), 'utf8');
    await writeFile(join(kernelFolder, 'kernel-metadata.json'), JSON.stringify({
      id: this.kernelId,
      title: KERNEL_SLUG,
      code_file: 'train.py',
      language: 'python',
      kernel_type: 'script',
      is_private: 'true',
      enable_gpu: 'true',
      enable_internet: 'true',
      machine_shape: ACCELERATOR,
      dataset_sources: [],
      competition_sources: [],
      kernel_sources: [],
      model_sources: [],
    }, null, 2), 'utf8');

    const output = await this.cliRun(['kernels', 'push', '-p', kernelFolder, '--accelerator', ACCELERATOR]);
    this.logger.log(`Treinamento #${runId} enviado ao Kaggle: ${output.trim()}`);
  }

  /** Status da última execução do notebook. */
  async state(): Promise<{ state: KaggleRunState; raw: string }> {
    const raw = (await this.cliRun(['kernels', 'status', this.kernelId])).trim();
    const text = raw.toLowerCase();
    if (/error|fail|cancel/.test(text)) return { state: 'FAILED', raw };
    if (text.includes('complete')) return { state: 'COMPLETE', raw };
    return { state: 'RUNNING', raw };
  }

  /** Métricas da última execução, incluindo o identificador do treinamento; `null` se indisponíveis. */
  async downloadMetrics(folder: string): Promise<TrainingMetrics | null> {
    await this.downloadFile(folder, METRICS_FILE, 5 * 60 * 1000);
    try {
      return JSON.parse(await readFile(join(folder, METRICS_FILE), 'utf8')) as TrainingMetrics;
    } catch {
      return null;
    }
  }

  /** Baixa o modelo ajustado (GGUF, centenas de MB) gerado pela última execução. */
  async downloadModel(folder: string): Promise<void> {
    await this.downloadFile(folder, TUNED_GGUF_FILE, 60 * 60 * 1000);
  }

  private async downloadFile(folder: string, file: string, timeout: number): Promise<void> {
    const pattern = `.*${file.replace(/\./g, '\\.')}$`;
    await this.cliRun(['kernels', 'output', this.kernelId, '-p', folder, '-o', '--file-pattern', pattern], timeout);
  }

  private async cliRun(args: string[], timeout = 5 * 60 * 1000): Promise<string> {
    try {
      const { stdout } = await run(this.cli, args, {
        timeout,
        maxBuffer: 10 * 1024 * 1024,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      });
      return stdout;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error('Kaggle CLI não encontrada: instale com "pip install kaggle" ou informe o caminho em KAGGLE_CLI');
      }
      const detail = (error as { stderr?: string; stdout?: string }).stderr || (error as { stdout?: string }).stdout;
      throw new Error(`Kaggle CLI falhou (${args.slice(0, 2).join(' ')}): ${(detail || (error as Error).message).trim()}`);
    }
  }

}
