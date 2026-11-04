import { Controller, Get, Post, Patch, Delete,
         Body, Param, ParseIntPipe } from '@nestjs/common';
import { CreditCardService } from './credit-card.service';
import { CreateCreditCardDto } from './dto/create-credit-card.dto';
import { UpdateCreditCardDto } from './dto/update-credit-card.dto';

@Controller('customers/:customerId/credit-cards')
export class CreditCardController {
  constructor(private readonly creditCardService: CreditCardService) {}

  //Cadastrar cartão
  @Post()
  create(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: CreateCreditCardDto,
  ) {
    return this.creditCardService.create(customerId, dto);
  }

  // Consultar cartões do cliente
  @Get()
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.creditCardService.findAll(customerId);
  }

  // Alterar cartão
  @Patch(':id')
  update(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCreditCardDto,
  ) {
    return this.creditCardService.update(id, customerId, dto);
  }

  // Remover cartão
  @Delete(':id')
  remove(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.creditCardService.remove(id, customerId);
  }

}
