import { Controller, Get, Header, Post, UseGuards } from '@nestjs/common';
import { ChatbotService } from './chatbot.service';
import { ChatbotTrainingService } from './chatbot-training.service';
import { toJsonl } from './training-dataset';
import { AdminGuard } from '../auth/admin.guard';

/** Endpoints administrativos do chatbot: feedback registrado e gestão do ajuste fino. */
@Controller('admin/chatbot')
@UseGuards(AdminGuard)
export class AdminChatbotController {
  constructor(
    private readonly chatbotService: ChatbotService,
    private readonly trainingService: ChatbotTrainingService,
  ) {}

  /** Totais e últimas avaliações registradas no chat. */
  @Get('feedback')
  feedback() {
    return this.chatbotService.feedback();
  }

  /** Modelo em uso, dados pendentes desde o último ajuste e histórico de treinamentos. */
  @Get('training')
  status() {
    return this.trainingService.status();
  }

  /** Dispara manualmente um ajuste fino com todas as vendas e avaliações registradas. */
  @Post('training')
  start() {
    return this.trainingService.start('MANUAL');
  }

  /** Prévia do dataset atual: totais e amostra de exemplos por origem. */
  @Get('training/dataset')
  async dataset() {
    const dataset = await this.trainingService.buildDataset();
    const all = [...dataset.training, ...dataset.validation];
    const sample = (['SALES', 'FEEDBACK', 'CATALOG', 'GUARDRAIL'] as const).flatMap(source =>
      all.filter(example => example.source === source).slice(0, 3).map(example => ({
        source: example.source,
        user: example.user,
        model: example.assistant,
      })));
    return {
      stats: dataset.stats,
      trainingExamples: dataset.training.length,
      validationExamples: dataset.validation.length,
      sample,
    };
  }

  /** Dataset completo em JSONL, no formato de conversa usado no ajuste fino. */
  @Get('training/dataset.jsonl')
  @Header('Content-Type', 'application/jsonl; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="chatbot-dataset.jsonl"')
  async datasetJsonl() {
    const dataset = await this.trainingService.buildDataset();
    return toJsonl(dataset.systemInstruction, [...dataset.training, ...dataset.validation]);
  }

}
