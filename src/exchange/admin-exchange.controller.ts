import { Controller, Get, Patch, Body, Param, Query, ParseIntPipe, ParseEnumPipe, UseGuards } from '@nestjs/common';
import { ExchangeService } from './exchange.service';
import { ReceiveExchangeDto } from './dto/receive-exchange.dto';
import { OrderStatus } from '../order/order-status';
import { AdminGuard } from '../auth/admin.guard';

// Operações do administrador sobre os pedidos de troca: acesso somente do perfil administrador
@Controller('admin/exchanges')
@UseGuards(AdminGuard)
export class AdminExchangeController {
  constructor(private readonly exchangeService: ExchangeService) {}

  // RF0043 - visualizar pedidos de troca (?status=IN_EXCHANGE)
  @Get()
  findAll(@Query('status', new ParseEnumPipe(OrderStatus, { optional: true })) status?: OrderStatus) {
    return this.exchangeService.findAllForAdmin(status);
  }

  // RF0042 - autorizar troca: TROCA AUTORIZADA
  @Patch(':id/authorize')
  authorize(@Param('id', ParseIntPipe) id: number) {
    return this.exchangeService.authorize(id);
  }

  // RF0044/RF0045 - confirmar recebimento dos itens: TROCADO e cupom de troca
  @Patch(':id/receive')
  receive(@Param('id', ParseIntPipe) id: number, @Body() dto: ReceiveExchangeDto) {
    return this.exchangeService.receive(id, dto);
  }

}
