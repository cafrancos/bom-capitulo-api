import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import * as bcrypt from 'bcrypt';


@Injectable()
export class CustomerService {

  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

async create(dto: CreateCustomerDto): Promise<Customer> {

  // RNF0032 - Confirmação de senha
  if (dto.password !== dto.confirmPassword) {
    throw new BadRequestException('As senhas não conferem');
  }

  // RN0026 - Verificar CPF único
  const cpfExists = await this.customerRepository.findOne({
    where: { cpf: dto.cpf },
  });
  if (cpfExists) {
    throw new ConflictException('CPF já cadastrado');
  }

  // RN0026 - Verificar email único
  const emailExists = await this.customerRepository.findOne({
    where: { email: dto.email },
  });
  if (emailExists) {
    throw new ConflictException('E-mail já cadastrado');
  }

  // RNF0033 - Criptografar senha
  const passwordHash = await bcrypt.hash(dto.password, 10);

  // Criar e salvar o cliente
  const customer = this.customerRepository.create({
    name: dto.name,
    email: dto.email,
    cpf: dto.cpf,
    gender: dto.gender,
    birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
    passwordHash,
    isActive: true,
  });

  return this.customerRepository.save(customer);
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

}
