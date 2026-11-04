import { Controller, Get, Post, Body, Param, ParseIntPipe } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('customers/:customerId/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // Finalizar compra
  @Post()
  create(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: CreateOrderDto,
  ) {
    return this.orderService.create(customerId, dto);
  }

  // Pedidos do cliente
  @Get()
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.orderService.findAll(customerId);
  }

  // Detalhe de um pedido
  @Get(':id')
  findOne(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.findOne(customerId, id);
  }

}
