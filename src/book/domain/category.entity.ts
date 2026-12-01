import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// Categoria de livro (RN0012: um livro pode ter mais de uma)
@Entity('categories')
export class Category {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

}
