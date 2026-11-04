import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService (RF0055 - histórico de vendas por categoria)', () => {
  let query: jest.Mock;
  let service: AnalyticsService;

  const CATEGORIES = [{ category: 'Clássico' }, { category: 'Ficção' }, { category: 'Suspense' }];

  beforeEach(() => {
    // 1ª consulta: categorias do catálogo; 2ª: totais por mês e categoria
    query = jest.fn()
      .mockResolvedValueOnce(CATEGORIES)
      .mockResolvedValueOnce([
        { month: '2026-01', category: 'Ficção', total: '97.50' },
        { month: '2026-03', category: 'Ficção', total: '32.50' },
        { month: '2026-02', category: 'Suspense', total: '72.80' },
      ]);
    service = new AnalyticsService({ query } as unknown as DataSource);
  });

  it('lista as categorias do catálogo', async () => {
    query.mockReset().mockResolvedValue(CATEGORIES);

    await expect(service.categories()).resolves.toEqual(['Clássico', 'Ficção', 'Suspense']);
  });

  it('agrupa por mês, com uma linha por categoria e zero nos meses sem venda (RN0071 / RN0073)', async () => {
    const result = await service.salesHistory({ start: '2026-01-01', end: '2026-03-31', categories: ['Ficção', 'Suspense'] });

    expect(result.months).toEqual([
      { key: '2026-01', label: 'jan/2026' },
      { key: '2026-02', label: 'fev/2026' },
      { key: '2026-03', label: 'mar/2026' },
    ]);
    expect(result.series).toEqual([
      { category: 'Ficção', values: [97.5, 0, 32.5], total: 130 },
      { category: 'Suspense', values: [0, 72.8, 0], total: 72.8 },
    ]);
  });

  it('considera somente compras ENTREGUE, o período informado e as categorias escolhidas', async () => {
    await service.salesHistory({ start: '2026-01-01', end: '2026-03-31', categories: ['Ficção'] });

    const [sql, params] = query.mock.calls[1];
    expect(sql).toContain('o.status = $1');
    expect(sql).toContain('sale.local_date < ($3::date + 1)');
    // a data da compra é convertida de UTC para o fuso do negócio antes de agrupar por mês
    expect(sql).toContain(`(o."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE $5`);
    expect(params).toEqual(['DELIVERED', '2026-01-01', '2026-03-31', ['Ficção'], 'America/Sao_Paulo']);
  });

  it('o período pode atravessar o ano', async () => {
    const result = await service.salesHistory({ start: '2025-11-15', end: '2026-02-10', categories: ['Ficção'] });

    expect(result.months.map(month => month.label)).toEqual(['nov/2025', 'dez/2025', 'jan/2026', 'fev/2026']);
  });

  it('RF0056 - recusa data de fim anterior à data de início', async () => {
    await expect(service.salesHistory({ start: '2026-05-01', end: '2026-04-30', categories: ['Ficção'] }))
      .rejects.toThrow('A data de fim não pode ser anterior à data de início');
  });

  it('RN0072 - recusa período maior que 24 meses', async () => {
    await expect(service.salesHistory({ start: '2024-01-01', end: '2026-01-31', categories: ['Ficção'] }))
      .rejects.toThrow('O período da análise pode ter no máximo 24 meses');
  });

  it('recusa categoria que não existe no catálogo', async () => {
    await expect(service.salesHistory({ start: '2026-01-01', end: '2026-03-31', categories: ['Poesia'] }))
      .rejects.toThrow(BadRequestException);
  });
});
