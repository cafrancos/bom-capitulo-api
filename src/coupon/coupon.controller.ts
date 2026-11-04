import { Controller, Get, Post, Body, Param, ParseIntPipe } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Controller()
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  // Valida um cupom promocional pelo código
  @Get('coupons/promotional/:code')
  findPromotional(@Param('code') code: string) {
    return this.couponService.findPromotional(code);
  }

  // Cupons de troca disponíveis do cliente
  @Get('customers/:customerId/coupons')
  findAvailableExchange(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.couponService.findAvailableExchange(customerId);
  }

  // Cria um cupom de troca para o cliente
  @Post('customers/:customerId/coupons')
  createExchange(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: CreateCouponDto,
  ) {
    return this.couponService.createExchange(customerId, dto);
  }

}
