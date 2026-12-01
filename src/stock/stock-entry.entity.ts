import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Index } from 'typeorm';
import { decimalTransformer } from '../common/decimal.transformer';
import { Supplier } from '../book/domain/supplier.entity';

// RF0051/RN0050 - cada entrada de itens de um livro no estoque, com custo, fornecedor e data.
// O maior custo das entradas forma o valor de venda do livro (RF0052, RN0051).
@Entity('stock_entries')
@Index(['bookId'])
export class StockEntry {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  bookId: number;

  // RN0061 - maior que zero
  @Column({ type: 'int' })
  quantity: number;

  // RN0062 - valor de custo de cada item
  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  costValue: number;

  @ManyToOne(() => Supplier, { eager: true })
  supplier: Supplier;

  // RNF0064 - data de entrada obrigatória
  @Column({ type: 'date' })
  entryDate: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

}
