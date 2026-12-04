// RF0034 - cálculo do frete, feito no servidor (o valor enviado pela tela não é usado)
//   frete = taxa base da região do estado de entrega + R$ 4,00 por kg do peso total dos livros
// A tela usa a mesma tabela para mostrar o frete antes da compra (freightService.ts no front).

export const PRICE_PER_KG = 4;

const REGIONS: { name: string; baseRate: number; states: string[] }[] = [
  { name: 'São Paulo', baseRate: 10, states: ['SP'] },
  { name: 'Sudeste', baseRate: 15, states: ['RJ', 'MG', 'ES'] },
  { name: 'Sul', baseRate: 18, states: ['PR', 'SC', 'RS'] },
  { name: 'Centro-Oeste', baseRate: 22, states: ['DF', 'GO', 'MT', 'MS'] },
  { name: 'Nordeste', baseRate: 28, states: ['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'] },
  { name: 'Norte', baseRate: 35, states: ['TO', 'PA', 'AP', 'RR', 'AM', 'AC', 'RO'] },
];

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

// Frete para o estado (UF) e o peso total em kg; nulo quando o estado não é atendido
export function calculateFreight(state: string, totalWeightKg: number): number | null {
  const uf = state.trim().toUpperCase();
  const region = REGIONS.find(r => r.states.includes(uf));
  if (!region) return null;

  const weightCost = round(round(totalWeightKg) * PRICE_PER_KG);
  return round(region.baseRate + weightCost);
}
