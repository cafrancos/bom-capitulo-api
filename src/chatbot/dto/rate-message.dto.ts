import { IsIn } from 'class-validator';
import type { ChatFeedback } from '../chat-message.entity';

export class RateMessageDto {
  @IsIn(['USEFUL', 'NOT_USEFUL'], { message: 'A avaliação deve ser USEFUL (útil) ou NOT_USEFUL (não útil)' })
  feedback: ChatFeedback;
}
