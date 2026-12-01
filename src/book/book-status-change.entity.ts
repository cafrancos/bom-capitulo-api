import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Book } from './book.entity';
import { BookStatusCategory } from './domain/book-status-category.entity';

export type BookStatusAction = 'INACTIVATED' | 'ACTIVATED';

// Histórico de inativações e ativações de livros, com a justificativa e a categoria (RN0015, RN0016, RN0017)
@Entity('book_status_changes')
export class BookStatusChange {

  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Book, { onDelete: 'CASCADE' })
  book: Book;

  @Column({ type: 'varchar' })
  action: BookStatusAction;

  @ManyToOne(() => BookStatusCategory, { eager: true })
  category: BookStatusCategory;

  @Column('text')
  justification: string;

  // RF0013 - inativação feita pelo sistema (sem estoque e com vendas abaixo do parâmetro)
  @Column({ default: false })
  automatic: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

}
