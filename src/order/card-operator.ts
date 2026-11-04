import { PaymentSnapshot } from './order.entity';

// RN0037 - simulação da operadora de cartão de crédito (permitida pelo documento de requisitos).
// Regra da simulação: cartões com final 0000 são recusados; os demais são aprovados.
export const DECLINED_CARD_SUFFIX = '0000';

export class CardOperator {

  static authorize(payment: PaymentSnapshot): { approved: boolean; message?: string } {
    if (payment.lastFourDigits === DECLINED_CARD_SUFFIX) {
      return { approved: false, message: `Cartão final ${payment.lastFourDigits} recusado pela operadora` };
    }
    return { approved: true };
  }

}
