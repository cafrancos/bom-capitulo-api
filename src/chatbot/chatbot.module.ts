import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatMessage } from './chat-message.entity';
import { TrainingRun } from './training-run.entity';
import { ChatbotService } from './chatbot.service';
import { ChatbotTrainingService } from './chatbot-training.service';
import { ChatbotTrainingJob } from './chatbot-training.job';
import { OllamaService } from './ollama.service';
import { KaggleService } from './kaggle.service';
import { ChatbotController } from './chatbot.controller';
import { AdminChatbotController } from './admin-chatbot.controller';
import { Order } from '../order/order.entity';
import { BookModule } from '../book/book.module';
import { CustomerModule } from '../customer/customer.module';
import { SettingsModule } from '../settings/settings.module';

/**
 * Módulo do chatbot de recomendação personalizada com IA generativa (RNF0044).
 * Google Gemma: ajuste fino no Kaggle e execução local no Ollama.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([ChatMessage, TrainingRun, Order]),
    BookModule,
    CustomerModule,
    SettingsModule,
  ],
  controllers: [ChatbotController, AdminChatbotController],
  providers: [ChatbotService, ChatbotTrainingService, ChatbotTrainingJob, OllamaService, KaggleService],
})
export class ChatbotModule {}
