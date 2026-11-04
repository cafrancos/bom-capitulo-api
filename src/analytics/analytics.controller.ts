import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { SalesHistoryQueryDto } from './dto/sales-history-query.dto';
import { AdminGuard } from '../auth/admin.guard';

// Análise do histórico de vendas: acesso somente do perfil administrador
@Controller('admin/analytics')
@UseGuards(AdminGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  // Categorias disponíveis para comparação
  @Get('categories')
  categories() {
    return this.analyticsService.categories();
  }

  // RF0055/RNF0043 - histórico de vendas por categoria e mês no período
  @Get('sales-history')
  salesHistory(@Query() query: SalesHistoryQueryDto) {
    return this.analyticsService.salesHistory(query);
  }

}
