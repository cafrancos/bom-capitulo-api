import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export type TransactionOperation = 'INSERT' | 'UPDATE' | 'DELETE';

// RNF0012 - registro de toda operação de escrita: data/hora, usuário responsável e dados alterados
@Entity('transaction_logs')
@Index(['entity', 'entityId'])
export class TransactionLog {

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  // Ex.: "cliente #12", "administrador", "sistema"
  @Column()
  user: string;

  @Column({ type: 'varchar' })
  operation: TransactionOperation;

  // Recurso alterado (ex.: orders, exchanges, cart, stock)
  @Column()
  entity: string;

  @Column({ type: 'varchar', nullable: true })
  entityId: string | null;

  // Operação executada (rota HTTP ou processo do sistema)
  @Column()
  action: string;

  // Dados enviados e resultado da operação (sem senhas e dados de cartão)
  @Column('jsonb', { nullable: true })
  data: unknown;

}
