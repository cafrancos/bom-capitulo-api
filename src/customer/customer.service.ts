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
