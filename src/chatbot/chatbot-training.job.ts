import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { ChatbotTrainingService } from './chatbot-training.service';

/** Intervalo entre as verificações. */
const CHECK_INTERVAL_MS = 60_000;

/**
 * Rotina de personalização contínua (RNF0044, item 3): acompanha os treinamentos em andamento e dispara um novo
 * ajuste fino quando os dados novos atingem o limite configurado. Desativável com CHATBOT_TRAINING_AUTO=false.
 */
@Injectable()
export class ChatbotTrainingJob implements OnApplicationBootstrap, OnApplicationShutdown {

  private readonly logger = new Logger(ChatbotTrainingJob.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(private readonly trainingService: ChatbotTrainingService) {}

  onApplicationBootstrap() {
    if (process.env.CHATBOT_TRAINING_AUTO === 'false') return;
    this.timer = setInterval(() => void this.run(), CHECK_INTERVAL_MS);
  }

  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
  }

  async run(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      await this.trainingService.refreshRunning();
      await this.trainingService.retrainIfNeeded();
    } catch (error) {
      this.logger.warn(`Verificação do ajuste fino falhou: ${(error as Error).message}`);
    } finally {
      this.running = false;
    }
  }

}
