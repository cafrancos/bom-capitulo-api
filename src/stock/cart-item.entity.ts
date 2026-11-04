import { Entity, PrimaryGeneratedColumn, Column, Unique, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type CartItemStatus = 'ACTIVE' | 'EXPIRED';

// RF0031/RN0044 - item no carrinho do cliente, bloqueado temporariamente no estoque.
// Ao expirar o prazo, o item é retirado do carrinho (EXPIRED) e desbloqueado (RN0045/RNF0042).
@Entity('cart_items')
@Unique(['customerId', 'bookId'])
export class CartItem {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  customerId: number;

  @Column()
  bookId: number;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar', default: 'ACTIVE' })
  status: CartItemStatus;

  // Prazo do bloqueio: renovado para todos os itens sempre que um item é incluído
  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

}
