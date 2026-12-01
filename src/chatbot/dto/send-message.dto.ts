import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class SendMessageDto {
  @IsString({ message: 'A mensagem deve ser um texto' })
  @IsNotEmpty({ message: 'Digite uma mensagem' })
  @MaxLength(1000, { message: 'A mensagem pode ter no máximo 1000 caracteres' })
  message: string;

  // Identifica a conversa, para o chatbot considerar as mensagens anteriores
  @IsOptional()
  @IsString()
  @MaxLength(64)
  sessionId?: string;
}
