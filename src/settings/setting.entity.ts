import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

// Parâmetros do sistema (ex.: prazo de bloqueio dos itens do carrinho)
@Entity('settings')
export class Setting {

  @PrimaryColumn()
  key: string;

  @Column()
  value: string;

  @UpdateDateColumn()
  updatedAt: Date;

}
