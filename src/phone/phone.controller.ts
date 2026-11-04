import { Controller, Get, Post, Patch, Delete,
         Body, Param, ParseIntPipe } from '@nestjs/common';
import { PhoneService } from './phone.service';
import { CreatePhoneDto } from './dto/create-phone';
import { UpdatePhoneDto } from './dto/update-phone';

@Controller('customers/:customerId/phones')
export class PhoneController {
  constructor(private readonly phoneService: PhoneService) {}

  // RN0026 - Cadastrar telefone
  @Post()
  create(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: CreatePhoneDto,
  ) {
    return this.phoneService.create(customerId, dto);
  }

  // Consultar telefones do cliente
  @Get()
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.phoneService.findAll(customerId);
  }

  // Alterar telefone
  @Patch(':id')
  update(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePhoneDto,
  ) {
    return this.phoneService.update(customerId, id, dto);
  }

  // Remover telefone
  @Delete(':id')
  remove(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.phoneService.remove(customerId, id);
  }

}
