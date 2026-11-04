import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreditCard } from './credit-card.entity';
import { CreateCreditCardDto } from './dto/create-credit-card.dto';
import { UpdateCreditCardDto } from './dto/update-credit-card.dto';
import { CustomerService } from '../customer/customer.service';

@Injectable()
export class CreditCardService {

  constructor(
    @InjectRepository(CreditCard)
    private creditCardRepository: Repository<CreditCard>,
    private customerService: CustomerService,
  ) {}

  //  Cadastrar cartão vinculado ao cliente
  async create(customerId: number, dto: CreateCreditCardDto): Promise<CreditCard> {
    const customer = await this.customerService.findOne(customerId);

    //Se isPreferred, remove preferencial anterior
    if (dto.isPreferred) {
      await this.creditCardRepository.update(
        { customer: { id: customerId }, isPreferred: true },
        { isPreferred: false },
      );
    }

    // Tokeniza o cartão
    const lastFourDigits = dto.cardNumber.slice(-4);
    const token = `tok_${dto.brand.toLowerCase()}_${lastFourDigits}_${Date.now()}`;

    const creditCard = this.creditCardRepository.create({
      token,
      lastFourDigits,
      brand: dto.brand,
      holderName: dto.holderName,
      expirationMonth: dto.expirationMonth,
      expirationYear: dto.expirationYear,
      isPreferred: dto.isPreferred ?? false,
      customer,
    });

    return this.creditCardRepository.save(creditCard);
  }

  // Consultar cartões do cliente
  async findAll(customerId: number): Promise<CreditCard[]> {
    return this.creditCardRepository.find({
      where: { customer: { id: customerId } },
    });
  }

  // Alterar cartão
  async update(id: number, customerId: number, dto: UpdateCreditCardDto): Promise<CreditCard> {
    const creditCard = await this.creditCardRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!creditCard) {
      throw new NotFoundException('Cartão não encontrado');
    }

    //Se isPreferred, remove preferencial anterior
    if (dto.isPreferred) {
      await this.creditCardRepository.update(
        { customer: { id: customerId }, isPreferred: true },
        { isPreferred: false },
      );
    }

    Object.assign(creditCard, {
      brand:           dto.brand           ?? creditCard.brand,
      holderName:      dto.holderName      ?? creditCard.holderName,
      expirationMonth: dto.expirationMonth ?? creditCard.expirationMonth,
      expirationYear:  dto.expirationYear  ?? creditCard.expirationYear,
      isPreferred:     dto.isPreferred     ?? creditCard.isPreferred,
    });

    return this.creditCardRepository.save(creditCard);
  }

  // Remover cartão
  async remove(id: number, customerId: number): Promise<{ message: string }> {
    const creditCard = await this.creditCardRepository.findOne({ where: { id, customer: { id: customerId } } });
    if (!creditCard) {
      throw new NotFoundException('Cartão não encontrado');
    }
    await this.creditCardRepository.remove(creditCard);
    return { message: 'Cartão removido com sucesso' };
  }

}
