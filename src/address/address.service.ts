import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './address.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { CustomerService, BILLING_ADDRESS, DELIVERY_ADDRESS } from '../customer/customer.service';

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
    // RN0021/RN0022 - trocar o tipo do único endereço de cobrança ou de entrega deixaria o cliente sem ele
    if (dto.identifierName !== undefined && dto.identifierName !== address.identifierName) {
      await this.assertNotLastRequired(customerId, address);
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
    await this.assertNotLastRequired(customerId, address);
    await this.addressRepository.remove(address);
    return { message: 'Endereço removido com sucesso' };
  }

  // RN0021/RN0022 - o cliente mantém ao menos um endereço de cobrança e um de entrega
  private async assertNotLastRequired(customerId: number, address: Address): Promise<void> {
    const kind = address.identifierName === BILLING_ADDRESS ? 'cobrança'
      : address.identifierName === DELIVERY_ADDRESS ? 'entrega' : null;
    if (!kind) return;
    const sameKind = await this.addressRepository.count({
      where: { customer: { id: customerId }, identifierName: address.identifierName },
    });
    if (sameKind <= 1) {
      throw new BadRequestException(`É obrigatório manter ao menos um endereço de ${kind} cadastrado`);
    }
  }

}
