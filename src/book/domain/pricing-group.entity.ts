import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { decimalTransformer } from '../../common/decimal.transformer';

// Grupo de precificação: margem de lucro aplicada sobre o custo para formar o valor de venda (RF0052, RN0013)
@Entity('pricing_groups')
export class PricingGroup {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  // Margem em porcentagem (ex.: 30 = valor de venda é o custo + 30%)
  @Column('decimal', { precision: 5, scale: 2, transformer: decimalTransformer })
  marginPercent: number;

}
