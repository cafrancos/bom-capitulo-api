import { Controller, Get, Post, Patch, Param, Query, ParseIntPipe, ParseEnumPipe, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderStatus } from './order-status';
import { AdminGuard } from '../auth/admin.guard';

// Operações do administrador sobre as compras: acesso somente do perfil administrador
@Controller('admin/orders')
@UseGuards(AdminGuard)
export class AdminOrderController {
  constructor(private readonly orderService: OrderService) {}

  // Consulta de compras, com filtro opcional por status (?status=APPROVED)
  @Get()
  findAll(@Query('status', new ParseEnumPipe(OrderStatus, { optional: true })) status?: OrderStatus) {
    return this.orderService.findAllForAdmin(status);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOneForAdmin(id);
  }

  // RN0037/RN0038 - valida a forma de pagamento: APROVADA ou REPROVADA
  @Post(':id/payment-validation')
  validatePayment(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.validatePayment(id);
  }

  // RF0039/RN0039 - despachar para entrega: EM TRANSPORTE
  @Patch(':id/dispatch')
  dispatch(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.dispatch(id);
  }

  // RF0040/RN0040 - confirmar entrega: ENTREGUE
  @Patch(':id/deliver')
  deliver(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.deliver(id);
  }

}
