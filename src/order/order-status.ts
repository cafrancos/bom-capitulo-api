import { BadRequestException } from '@nestjs/common';

// Status da compra e dos pedidos de troca (RF0038 a RF0045, RN0038 a RN0043)
export const OrderStatus = {
  PROCESSING: 'PROCESSING',                   // EM PROCESSAMENTO
  APPROVED: 'APPROVED',                       // APROVADA
  REJECTED: 'REJECTED',                       // REPROVADA
  IN_TRANSIT: 'IN_TRANSIT',                   // EM TRANSPORTE
  DELIVERED: 'DELIVERED',                     // ENTREGUE
  IN_EXCHANGE: 'IN_EXCHANGE',                 // EM TROCA
  EXCHANGE_AUTHORIZED: 'EXCHANGE_AUTHORIZED', // TROCA AUTORIZADA
  EXCHANGED: 'EXCHANGED',                     // TROCADO
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PROCESSING: 'EM PROCESSAMENTO',
  APPROVED: 'APROVADA',
  REJECTED: 'REPROVADA',
  IN_TRANSIT: 'EM TRANSPORTE',
  DELIVERED: 'ENTREGUE',
  IN_EXCHANGE: 'EM TROCA',
  EXCHANGE_AUTHORIZED: 'TROCA AUTORIZADA',
  EXCHANGED: 'TROCADO',
};

// Compras efetivadas: as em processamento ainda não foram aprovadas e as reprovadas não se concretizaram.
// Usadas no ranking do cliente (RN0027) e nas preferências do chatbot (RNF0044).
export const EFFECTIVE_PURCHASE_STATUSES: OrderStatus[] = [
  OrderStatus.APPROVED,
  OrderStatus.IN_TRANSIT,
  OrderStatus.DELIVERED,
  OrderStatus.IN_EXCHANGE,
  OrderStatus.EXCHANGE_AUTHORIZED,
  OrderStatus.EXCHANGED,
];

// Impede ações fora da sequência de status (ex.: despachar compra que não foi aprovada)
export function assertStatus(entity: { status: OrderStatus }, expected: OrderStatus, action: string): void {
  if (entity.status !== expected) {
    throw new BadRequestException(
      `Não é possível ${action}: o status atual é ${ORDER_STATUS_LABELS[entity.status]} ` +
      `e deveria ser ${ORDER_STATUS_LABELS[expected]}`,
    );
  }
}
