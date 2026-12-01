import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// Autor (tabela de domínio - RNF0013)
@Entity('authors')
export class Author {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

}
