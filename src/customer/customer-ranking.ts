/**
 * Ranking do cliente (RN0027): número que posiciona o cliente entre os clientes ativos pelo perfil de compras.
 *
 * O perfil de compras combina o valor gasto e a frequência de compra, considerando apenas as compras efetivadas
 * (sem as em processamento e as reprovadas). A pontuação é:
 *   pontos = valor gasto em R$ (arredondado) + 10 pontos por compra efetivada
 * O ranking é a posição do cliente pela pontuação: 1 é o cliente de maior pontuação. Clientes com a mesma
 * pontuação ocupam a mesma posição, e a próxima posição considera os empatados (1, 2, 2, 4).
 */

/** Pontos somados a cada compra efetivada, para valorizar a frequência além do valor gasto. */
export const POINTS_PER_PURCHASE = 10;

/** Compras efetivadas de um cliente. */
export interface CustomerPurchaseSummary {
  customerId: number;
  totalSpent: number;
  purchases: number;
}

/** Ranking calculado de um cliente. */
export interface CustomerRanking {
  customerId: number;
  /** Posição do cliente (1 = maior pontuação). */
  position: number;
  /** Total de clientes ativos considerados no ranking. */
  totalCustomers: number;
  score: number;
  totalSpent: number;
  purchases: number;
}

export function rankingScore(totalSpent: number, purchases: number): number {
  return Math.round(totalSpent) + purchases * POINTS_PER_PURCHASE;
}

/**
 * Calcula o ranking dos clientes informados. Clientes sem compras efetivadas entram com 0 pontos.
 *
 * @returns os clientes ordenados pela posição (empates ordenados pelo código do cliente).
 */
export function buildRanking(customerIds: number[], summaries: CustomerPurchaseSummary[]): CustomerRanking[] {
  const byCustomer = new Map(summaries.map(summary => [summary.customerId, summary]));
  const entries = customerIds
    .map(customerId => {
      const summary = byCustomer.get(customerId);
      const totalSpent = Math.round((summary?.totalSpent ?? 0) * 100) / 100;
      const purchases = summary?.purchases ?? 0;
      return { customerId, totalSpent, purchases, score: rankingScore(totalSpent, purchases) };
    })
    .sort((a, b) => b.score - a.score || a.customerId - b.customerId);

  let position = 0;
  return entries.map((entry, index) => {
    if (index === 0 || entry.score !== entries[index - 1].score) position = index + 1;
    return { ...entry, position, totalCustomers: entries.length };
  });
}
