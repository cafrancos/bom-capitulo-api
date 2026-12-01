import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// Editora (tabela de domínio - RNF0013)
@Entity('publishers')
export class Publisher {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

}
