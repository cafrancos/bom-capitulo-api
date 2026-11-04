import { Controller, Get, Post, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ExchangeService } from './exchange.service';
import { CreateExchangeDto } from './dto/create-exchange.dto';

@Controller('customers/:customerId')
export class ExchangeController {
  constructor(private readonly exchangeService: ExchangeService) {}

  // RF0041 - solicitar troca de itens (ou de toda a compra) a partir das compras realizadas
  @Post('orders/:orderId/exchanges')
  request(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() dto: CreateExchangeDto,
  ) {
    return this.exchangeService.request(customerId, orderId, dto);
  }

  // Trocas solicitadas pelo cliente
  @Get('exchanges')
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.exchangeService.findByCustomer(customerId);
  }

}
