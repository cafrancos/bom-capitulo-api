import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreditCardService } from './credit-card.service';
import { CreditCard } from './credit-card.entity';
import { CustomerService } from '../customer/customer.service';

describe('CreditCardService', () => {
  let service: CreditCardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreditCardService,
        { provide: getRepositoryToken(CreditCard), useValue: {} },
        { provide: CustomerService, useValue: {} },
      ],
    }).compile();

    service = module.get<CreditCardService>(CreditCardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
