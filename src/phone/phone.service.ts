import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Phone } from './phone.entity';
import { CreatePhoneDto } from './dto/create-phone';
import { UpdatePhoneDto } from './dto/update-phone';
import { CustomerService } from '../customer/customer.service';

@Injectable()
export class PhoneService {

  constructor(
    @InjectRepository(Phone)
    private phoneRepository: Repository<Phone>,
    private customerService: CustomerService,
  ) {}

  // RN0026 - Cadastrar telefone vinculado ao cliente
  async create(customerId: number, dto: CreatePhoneDto): Promise<Phone> {
    const customer = await this.customerService.findOne(customerId);

    const phone = this.phoneRepository.create({
      ...dto,
      customer,
    });

    return this.phoneRepository.save(phone);
  }

  // Consultar telefones do cliente
  async findAll(customerId: number): Promise<Phone[]> {
    return this.phoneRepository.find({
      where: { customer: { id: customerId } },
    });
  }

  // Alterar telefone
  async update(customerId: number, id: number, dto: UpdatePhoneDto): Promise<Phone> {
    const phone = await this.phoneRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!phone) {
      throw new NotFoundException('Telefone não encontrado');
    }
    Object.assign(phone, dto);
    return this.phoneRepository.save(phone);
  }

  // Remover telefone
  async remove(customerId: number, id: number): Promise<{ message: string }> {
    const phone = await this.phoneRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!phone) {
      throw new NotFoundException('Telefone não encontrado');
    }
    // RN0026 - o cliente mantém ao menos um telefone
    const phones = await this.phoneRepository.count({ where: { customer: { id: customerId } } });
    if (phones <= 1) {
      throw new BadRequestException('É obrigatório manter ao menos um telefone cadastrado');
    }
    await this.phoneRepository.remove(phone);
    return { message: 'Telefone removido com sucesso' };
  }

}
