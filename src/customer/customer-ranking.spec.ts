import { buildRanking, rankingScore, POINTS_PER_PURCHASE } from './customer-ranking';

describe('Ranking do cliente (RN0027)', () => {

  it('pontua o valor gasto e a frequência de compras', () => {
    expect(rankingScore(250.4, 3)).toBe(250 + 3 * POINTS_PER_PURCHASE);
    expect(rankingScore(0, 0)).toBe(0);
  });

  it('ordena pela pontuação: o cliente de maior pontuação é o 1º', () => {
    const ranking = buildRanking([1, 2, 3], [
      { customerId: 1, totalSpent: 100, purchases: 1 },
      { customerId: 2, totalSpent: 500, purchases: 2 },
      { customerId: 3, totalSpent: 300, purchases: 5 },
    ]);
    expect(ranking.map(item => [item.customerId, item.position, item.score])).toEqual([
      [2, 1, 520],
      [3, 2, 350],
      [1, 3, 110],
    ]);
    expect(ranking.every(item => item.totalCustomers === 3)).toBe(true);
  });

  it('clientes empatados ocupam a mesma posição e a seguinte considera os empatados', () => {
    const ranking = buildRanking([1, 2, 3, 4], [
      { customerId: 1, totalSpent: 200, purchases: 1 },
      { customerId: 2, totalSpent: 200, purchases: 1 },
      { customerId: 3, totalSpent: 400, purchases: 1 },
    ]);
    expect(ranking.map(item => [item.customerId, item.position])).toEqual([[3, 1], [1, 2], [2, 2], [4, 4]]);
  });

  it('cliente sem compras efetivadas entra no ranking com 0 pontos', () => {
    const [only] = buildRanking([7], []);
    expect(only).toMatchObject({ customerId: 7, position: 1, score: 0, totalSpent: 0, purchases: 0 });
  });
});
