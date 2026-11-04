import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { TokenService } from '../auth/token.service';

describe('CustomerController', () => {
  let controller: CustomerController;
  let customerService: { login: jest.Mock };
  let tokenService: { sign: jest.Mock };

  beforeEach(async () => {
    customerService = { login: jest.fn().mockResolvedValue({ id: 12, name: 'Maria' }) };
    tokenService = { sign: jest.fn().mockReturnValue('token-do-cliente') };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        { provide: CustomerService, useValue: customerService },
        { provide: TokenService, useValue: tokenService },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('o login do cliente devolve o cliente e um token do perfil cliente', async () => {
    await expect(controller.login({ id: 12, password: 'Senha@123' }))
      .resolves.toEqual({ id: 12, name: 'Maria', token: 'token-do-cliente' });
    expect(tokenService.sign).toHaveBeenCalledWith('CUSTOMER', 12);
  });
});
