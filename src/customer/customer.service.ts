import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import * as bcrypt from 'bcrypt';
import { Phone } from '../phone/phone.entity';
import { Address } from '../address/address.entity';


// Nomes que identificam os endereços obrigatórios do cliente (os mesmos usados pela tela)
export const BILLING_ADDRESS = 'Cobrança';
export const DELIVERY_ADDRESS = 'Entrega';

@Injectable()
export class CustomerService {

  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

async create(dto: CreateCustomerDto): Promise<Customer> {

  //Confirmação de senha
  if (dto.password !== dto.confirmPassword) {
    throw new BadRequestException('As senhas não conferem');
  }

  //Verificar CPF único
  const cpfExists = await this.customerRepository.findOne({
    where: { cpf: dto.cpf },
  });
  if (cpfExists) {
    throw new ConflictException('CPF já cadastrado');
  }

  //Verificar email único
  const emailExists = await this.customerRepository.findOne({
    where: { email: dto.email },
  });
  if (emailExists) {
    throw new ConflictException('E-mail já cadastrado');
  }

  //Criptografar senha
  const passwordHash = await bcrypt.hash(dto.password, 10);

  // RN0021/RN0022/RN0026 - cliente, telefone e endereços de cobrança e de entrega são gravados juntos:
  // se algum falhar, nada é gravado
  return this.customerRepository.manager.transaction(async manager => {
    const customer = await manager.save(manager.create(Customer, {
      name: dto.name,
      email: dto.email,
      cpf: dto.cpf,
      gender: dto.gender,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      passwordHash,
      isActive: true,
    }));

    await manager.save(manager.create(Phone, { ...dto.phone, customer }));
    await manager.save(manager.create(Address, { ...dto.billingAddress, identifierName: BILLING_ADDRESS, customer }));
    await manager.save(manager.create(Address, { ...dto.deliveryAddress, identifierName: DELIVERY_ADDRESS, customer }));

    return customer;
  });
}

async findAll(): Promise<Customer[]> {
  return this.customerRepository.find({
    where: { isActive: true },
  });
}

async findOne(id: number): Promise<Customer> {
  const customer = await this.customerRepository.findOne({
    where: { id, isActive: true },
  });
  if (!customer) {
    throw new NotFoundException('Cliente não encontrado');
  }
  return customer;
}

async update(id: number, dto: UpdateCustomerDto): Promise<Customer> {
  const customer = await this.findOne(id);

  // RF0028 - Se vier nova senha, valida confirmação e criptografa
  if (dto.password) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('As senhas não conferem');
    }
    customer.passwordHash = await bcrypt.hash(dto.password, 10);
  }

  // E-mail continua único ao ser alterado
  if (dto.email && dto.email !== customer.email) {
    const emailExists = await this.customerRepository.findOne({
      where: { email: dto.email },
    });
    if (emailExists) {
      throw new ConflictException('E-mail já cadastrado');
    }
  }

  // Atualiza apenas os campos que vieram no dto
  if (dto.name)      customer.name      = dto.name;
  if (dto.email)     customer.email     = dto.email;
  if (dto.gender)    customer.gender    = dto.gender;
  if (dto.birthDate) customer.birthDate = new Date(dto.birthDate);

  return this.customerRepository.save(customer);
}

async deactivate(id: number): Promise<{ message: string }> {
  const customer = await this.findOne(id);
  customer.isActive = false;
  await this.customerRepository.save(customer);
  return { message: 'Cliente inativado com sucesso' };
}

async login(id: number, password: string): Promise<Customer> {
  // Busca o cliente pelo id
  const customer = await this.customerRepository.findOne({ where: { id } });

  if (!customer) {
    throw new NotFoundException('Código de cliente não encontrado');
  }

  if (!customer.isActive) {
    throw new BadRequestException('Esta conta está inativa');
  }

  // Valida a senha
  const passwordMatch = await bcrypt.compare(password, customer.passwordHash);
  if (!passwordMatch) {
    throw new BadRequestException('Senha incorreta');
  }

  return customer;
}


}
