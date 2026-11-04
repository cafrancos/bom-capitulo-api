import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

// Estoque físico de cada livro (os livros ainda são mockados; o id é o mesmo do catálogo do front)
@Entity('stock')
export class Stock {

  @PrimaryColumn()
  bookId: number;

  @Column()
  title: string;

  // RF0055 - categoria do livro, usada na análise de vendas por categoria
  @Column({ type: 'varchar', nullable: true })
  category: string | null;

  @Column({ type: 'int' })
  quantity: number;

  @UpdateDateColumn()
  updatedAt: Date;

}
