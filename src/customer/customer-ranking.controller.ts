import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { CustomerRankingService } from './customer-ranking.service';
import { AdminGuard } from '../auth/admin.guard';
import { CustomerGuard } from '../auth/customer.guard';

/** RN0027 - ranking numérico do cliente pelo perfil de compras. */
@Controller()
export class CustomerRankingController {
  constructor(private readonly rankingService: CustomerRankingService) {}

  /** Ranking de todos os clientes ativos, para o administrador. */
  @Get('admin/customers/ranking')
  @UseGuards(AdminGuard)
  list() {
    return this.rankingService.list();
  }

  /** Ranking do próprio cliente autenticado. */
  @Get('customers/:customerId/ranking')
  @UseGuards(CustomerGuard)
  forCustomer(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.rankingService.forCustomer(customerId);
  }
}
