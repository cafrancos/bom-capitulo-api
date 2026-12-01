import {
  Entity, PrimaryColumn, Column, ManyToOne, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from '../common/decimal.transformer';
import { Author } from './domain/author.entity';
import { Category } from './domain/category.entity';
import { Publisher } from './domain/publisher.entity';
import { PricingGroup } from './domain/pricing-group.entity';

export interface BookDimensions {
  height: number;
  width: number;
  weight: number;
  depth: number;
}

// Cadastro único de livros (RF0011). O id é o código único do livro (RNF0021), o mesmo usado no estoque,
// no carrinho e nos pedidos.
@Entity('books')
export class Book {

  @PrimaryColumn()
  id: number;

  @Column()
  title: string;

  // RN0011 - dados obrigatórios (as relações aceitam nulo só por causa dos livros gravados antes dos domínios;
  // o cadastro exige todos e o script de implantação completa os antigos)
  @ManyToOne(() => Author, { nullable: true, eager: true })
  author: Author | null;

  // RN0012 - um livro pode ter mais de uma categoria; a primeira é a principal (catálogo e análise de vendas)
  @ManyToMany(() => Category, { eager: true })
  @JoinTable({ name: 'book_categories' })
  categories: Category[];

  @Column({ type: 'int' })
  year: number;

  @ManyToOne(() => Publisher, { nullable: true, eager: true })
  publisher: Publisher | null;

  @Column()
  edition: string;

  @Column()
  isbn: string;

  @Column({ type: 'int' })
  pageCount: number;

  @Column('text')
  synopsis: string;

  @Column('jsonb')
  dimensions: BookDimensions;

  @ManyToOne(() => PricingGroup, { nullable: true, eager: true })
  pricingGroup: PricingGroup | null;

  @Column()
  barcode: string;

  // Categoria principal, na ordem do cadastro (a ordem das categorias não é garantida pela tabela de ligação)
  @Column({ type: 'varchar', nullable: true })
  mainCategory: string | null;

  // RF0052/RN0013/RN0051 - valor de venda: maior custo de entrada + margem do grupo de precificação,
  // ou o valor alterado pelo administrador (RN0014). Nulo enquanto o livro não tem entrada em estoque.
  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer, nullable: true })
  price: number | null;

  // RN0014 - valor definido manualmente pelo administrador (nulo = usa o valor calculado)
  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer, nullable: true })
  manualPrice: number | null;

  // RN0014 - gerente de vendas que autorizou um valor abaixo da margem do grupo
  @Column({ type: 'varchar', nullable: true })
  priceAuthorizedBy: string | null;

  // RF0012/RF0013/RF0016 - livro inativo não aparece no catálogo nem pode ir para o carrinho
  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

}
