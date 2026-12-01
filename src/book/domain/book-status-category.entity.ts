import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

export type BookStatusCategoryType = 'INACTIVATION' | 'ACTIVATION';

// Categoria de inativação ou de ativação de livro (RN0015, RN0016, RN0017)
@Entity('book_status_categories')
@Unique(['name', 'type'])
export class BookStatusCategory {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'varchar' })
  type: BookStatusCategoryType;

}

// RN0016 - categoria de toda inativação automática
export const OUT_OF_MARKET = 'FORA DE MERCADO';
