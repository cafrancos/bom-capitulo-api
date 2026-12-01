import { Body, Controller, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ChatbotService } from './chatbot.service';
import { SendMessageDto } from './dto/send-message.dto';
import { RateMessageDto } from './dto/rate-message.dto';
import { CustomerGuard } from '../auth/customer.guard';

/** Endpoints do chatbot para o perfil cliente; acesso restrito ao próprio cliente autenticado (CustomerGuard). */
@Controller('customers/:customerId/chat')
@UseGuards(CustomerGuard)
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  /** Envia uma mensagem ao chatbot e devolve a resposta com os livros recomendados. */
  @Post()
  chat(@Param('customerId', ParseIntPipe) customerId: number, @Body() dto: SendMessageDto) {
    return this.chatbotService.chat(customerId, dto);
  }

  /** Registra a avaliação de uma resposta como útil ou não útil. */
  @Patch(':messageId/feedback')
  rate(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('messageId', ParseIntPipe) messageId: number,
    @Body() dto: RateMessageDto,
  ) {
    return this.chatbotService.rate(customerId, messageId, dto.feedback);
  }

}
