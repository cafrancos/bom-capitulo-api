import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart-item.dto';

// RF0031/RF0032 - carrinho do cliente, com bloqueio temporário dos itens (RN0044)
@Controller('customers/:customerId/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  find(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.cartService.getCart(customerId);
  }

  @Post('items')
  addItem(@Param('customerId', ParseIntPipe) customerId: number, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(customerId, dto.bookId, dto.quantity);
  }

  @Patch('items/:bookId')
  updateItem(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(customerId, bookId, dto.quantity);
  }

  @Delete('items/:bookId')
  removeItem(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('bookId', ParseIntPipe) bookId: number,
  ) {
    return this.cartService.removeItem(customerId, bookId);
  }

  @Delete()
  clear(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.cartService.clear(customerId);
  }

}
