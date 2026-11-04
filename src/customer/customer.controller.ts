import { Controller, Get, Post, Patch,
         Body, Param, ParseIntPipe } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { TokenService } from '../auth/token.service';

@Controller('customers')
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly tokenService: TokenService,
  ) {}

  //Cadastrar cliente
  @Post()
  create(@Body() dto: CreateCustomerDto) {
    return this.customerService.create(dto);
  }

  //Consultar clientes
  @Get()
  findAll() {
    return this.customerService.findAll();
  }

  //Consultar cliente por id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customerService.findOne(id);
  }

  //Alterar cliente
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCustomerDto) {
    return this.customerService.update(id, dto);
  }

  //Inativar cliente
  @Patch(':id/deactivate')
  deactivate(@Param('id', ParseIntPipe) id: number) {
    return this.customerService.deactivate(id);
  }

  // Login do cliente (devolve também o token do perfil cliente)
@Post('login')
  async login(@Body() body: { id: number; password: string }) {
    const customer = await this.customerService.login(body.id, body.password);
    return { ...customer, token: this.tokenService.sign('CUSTOMER', customer.id) };
}


}
