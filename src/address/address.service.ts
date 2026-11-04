import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './address.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { CustomerService } from '../customer/customer.service';

@Injectable()
export class AddressService {

  constructor(
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
    private customerService: CustomerService,
  ) {}

  //Cadastrar endereço cliente
  async create(customerId: number, dto: CreateAddressDto): Promise<Address> {
    // Verifica se o cliente existe
    const customer = await this.customerService.findOne(customerId);

    const address = this.addressRepository.create({
      ...dto,
      customer,
    });

    return this.addressRepository.save(address);
  }

  //Consultar endereços do cliente
  async findAll(customerId: number): Promise<Address[]> {
    return this.addressRepository.find({
      where: { customer: { id: customerId } },
    });
  }

  //Alterar endereço
  async update(customerId: number, id: number, dto: UpdateAddressDto): Promise<Address> {
    const address = await this.addressRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!address) {
      throw new NotFoundException('Endereço não encontrado');
    }
    Object.assign(address, dto);
    return this.addressRepository.save(address);
  }

  // Remover endereço
  async remove(customerId: number, id: number): Promise<{ message: string }> {
    const address = await this.addressRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!address) {
      throw new NotFoundException('Endereço não encontrado');
    }
    await this.addressRepository.remove(address);
    return { message: 'Endereço removido com sucesso' };
  }

}
