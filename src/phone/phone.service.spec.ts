import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PhoneService } from './phone.service';
import { Phone } from './phone.entity';
import { CustomerService } from '../customer/customer.service';

describe('PhoneService', () => {
  let service: PhoneService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PhoneService,
        { provide: getRepositoryToken(Phone), useValue: {} },
        { provide: CustomerService, useValue: {} },
      ],
    }).compile();

    service = module.get<PhoneService>(PhoneService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
