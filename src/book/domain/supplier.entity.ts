import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// Fornecedor dos itens que entram no estoque (RN0050)
@Entity('suppliers')
export class Supplier {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'varchar', nullable: true })
  email: string | null;

}
