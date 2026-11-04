import { Controller, Get, Post, Patch, Delete,
         Body, Param, ParseIntPipe } from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Controller('customers/:customerId/addresses')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  // Cadastrar endereço
  @Post()
  create(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: CreateAddressDto,
  ) {
    return this.addressService.create(customerId, dto);
  }

  //Consultar endereços do cliente
  @Get()
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.addressService.findAll(customerId);
  }

  //Alterar endereço
  @Patch(':id')
  update(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressService.update(customerId, id, dto);
  }

  // Remover endereço
  @Delete(':id')
  remove(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.addressService.remove(customerId, id);
  }

}
