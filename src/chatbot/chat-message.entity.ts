import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Customer } from '../customer/customer.entity';

export type ChatFeedback = 'USEFUL' | 'NOT_USEFUL';

/** Mensagem do chat: pergunta do cliente, resposta do chatbot e avaliação da resposta (RNF0044). */
@Entity('chat_messages')
export class ChatMessage {

  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  customer: Customer;

  /** Identificador da conversa, usado para recuperar o histórico enviado como contexto. */
  @Column({ type: 'varchar', length: 64 })
  sessionId: string;

  @Column('text')
  question: string;

  @Column('text')
  answer: string;

  /** Livros do catálogo recomendados na resposta (exibidos como cards). */
  @Column('jsonb', { default: [] })
  recommendedBookIds: number[];

  /** Modelo que gerou a resposta (base, ajustado ou `guardrail`). */
  @Column({ type: 'varchar' })
  model: string;

  /** Treinamento que originou o modelo ajustado; `null` quando a resposta não veio do modelo ajustado. */
  @Column({ type: 'int', nullable: true })
  trainingRunId: number | null;

  /** Avaliação do cliente (RNF0044, item 3). */
  @Column({ type: 'varchar', nullable: true })
  feedback: ChatFeedback | null;

  @Column({ type: 'timestamptz', nullable: true })
  feedbackAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

}
