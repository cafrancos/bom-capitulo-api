import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { OrderStatus } from '../order/order-status';
import { SalesHistoryQueryDto } from './dto/sales-history-query.dto';
import { BUSINESS_TIMEZONE } from '../common/database-timezone';

// RN0072 - período máximo da análise
const MAX_MONTHS = 24;

const MONTH_NAMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export interface SalesHistory {
  start: string;
  end: string;
  // Eixo horizontal: um ponto por mês do período (RN0071)
  months: { key: string; label: string }[];
  // Uma linha por categoria, com o valor vendido em reais em cada mês (RNF0043)
  series: { category: string; values: number[]; total: number }[];
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

// Meses do período, de "AAAA-MM" de início a "AAAA-MM" de fim
function monthsBetween(start: string, end: string): string[] {
  let [year, month] = start.slice(0, 7).split('-').map(Number);
  const [endYear, endMonth] = end.slice(0, 7).split('-').map(Number);
  const months: string[] = [];
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month).padStart(2, '0')}`);
    month++;
    if (month > 12) { month = 1; year++; }
  }
  return months;
}

@Injectable()
export class AnalyticsService {

  constructor(private readonly dataSource: DataSource) {}

  // Categorias dos livros do catálogo, para o administrador escolher o que comparar
  async categories(): Promise<string[]> {
    const rows: { category: string }[] = await this.dataSource.query(
      'SELECT DISTINCT category FROM stock WHERE category IS NOT NULL ORDER BY category',
    );
    return rows.map(row => row.category);
  }

  // RF0055 - histórico de vendas por categoria no período, agrupado por mês.
  // Somente compras ENTREGUE; valor = soma de preço pago x quantidade dos itens da categoria.
  async salesHistory(query: SalesHistoryQueryDto): Promise<SalesHistory> {
    const { start, end } = query;
    const categories = [...new Set(query.categories)];

    if (Number.isNaN(Date.parse(start)) || Number.isNaN(Date.parse(end))) {
      throw new BadRequestException('Informe datas válidas para o período');
    }
    // RF0056 - a data de fim não pode ser anterior à de início
    if (end < start) {
      throw new BadRequestException('A data de fim não pode ser anterior à data de início');
    }
    const months = monthsBetween(start, end);
    if (months.length > MAX_MONTHS) {
      throw new BadRequestException(`O período da análise pode ter no máximo ${MAX_MONTHS} meses`);
    }

    const known = await this.categories();
    const unknown = categories.filter(category => !known.includes(category));
    if (unknown.length > 0) {
      throw new BadRequestException(`Categoria não encontrada: ${unknown.join(', ')}`);
    }

    // Uma única consulta agregada no banco: abre os itens de cada compra, junta com a categoria
    // do livro e soma por mês e categoria. A data da compra (gravada em UTC) é convertida para o
    // fuso do negócio antes de filtrar e agrupar. A data de fim entra inteira (até 23:59:59).
    const rows: { month: string; category: string; total: string }[] = await this.dataSource.query(
      `SELECT to_char(date_trunc('month', sale.local_date), 'YYYY-MM') AS month,
              s.category AS category,
              SUM((item->>'unitPrice')::numeric * (item->>'quantity')::int) AS total
         FROM orders o
        CROSS JOIN LATERAL (SELECT (o."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE $5 AS local_date) sale
        CROSS JOIN LATERAL jsonb_array_elements(o.items) item
         JOIN stock s ON s."bookId" = (item->>'bookId')::int
        WHERE o.status = $1
          AND sale.local_date >= $2::date
          AND sale.local_date < ($3::date + 1)
          AND s.category = ANY($4)
        GROUP BY 1, 2`,
      [OrderStatus.DELIVERED, start, end, categories, BUSINESS_TIMEZONE],
    );

    const totals = new Map(rows.map(row => [`${row.month}|${row.category}`, Number(row.total)]));

    return {
      start,
      end,
      months: months.map(key => {
        const [year, month] = key.split('-').map(Number);
        return { key, label: `${MONTH_NAMES[month - 1]}/${year}` };
      }),
      // RN0073 - mês sem vendas na categoria entra como R$ 0,00
      series: categories.map(category => {
        const values = months.map(month => round(totals.get(`${month}|${category}`) ?? 0));
        return { category, values, total: round(values.reduce((sum, value) => sum + value, 0)) };
      }),
    };
  }

}
