import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException } from '@nestjs/common';
import { PaymentValidationJob } from './payment-validation.job';
import { Order } from './order.entity';
import { OrderService } from './order.service';
import { OrderStatus } from './order-status';
import { SettingsService } from '../settings/settings.service';
import { TransactionLogService } from '../transaction-log/transaction-log.service';

describe('PaymentValidationJob (RN0037 / RN0038 - validação automática pelo sistema)', () => {
  let job: PaymentValidationJob;
  let orderRepository: { find: jest.Mock };
  let orderService: { validatePayment: jest.Mock };
  let logService: { record: jest.Mock };

  beforeEach(async () => {
    orderRepository = { find: jest.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]) };
    orderService = {
      validatePayment: jest.fn(async id => ({ id, status: OrderStatus.APPROVED, statusReason: null })),
    };
    logService = { record: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentValidationJob,
        { provide: getRepositoryToken(Order), useValue: orderRepository },
        { provide: OrderService, useValue: orderService },
        { provide: SettingsService, useValue: { getNumber: jest.fn().mockResolvedValue(10) } },
        { provide: TransactionLogService, useValue: logService },
      ],
    }).compile();

    job = module.get(PaymentValidationJob);
  });

  it('valida apenas compras EM PROCESSAMENTO finalizadas há mais tempo que o atraso parametrizado', async () => {
    await expect(job.run()).resolves.toBe(2);

    const { where } = orderRepository.find.mock.calls[0][0];
    expect(where.status).toBe(OrderStatus.PROCESSING);
    // Compara no banco: createdAt <= now() - atraso
    expect(where.createdAt.getSql('"createdAt"')).toBe('"createdAt" <= now() - make_interval(secs => :delaySeconds)');
    expect(where.createdAt.objectLiteralParameters).toEqual({ delaySeconds: 10 });
    expect(orderService.validatePayment).toHaveBeenCalledWith(1);
    expect(orderService.validatePayment).toHaveBeenCalledWith(2);
  });

  it('RNF0012 - registra a alteração de status feita pelo sistema', async () => {
    await job.run();

    expect(logService.record).toHaveBeenCalledWith(expect.objectContaining({
      user: 'sistema', operation: 'UPDATE', entity: 'orders', entityId: 1,
      data: { status: OrderStatus.APPROVED, statusReason: null },
    }));
  });

  it('segue para as próximas compras quando uma delas já foi validada por outra operação', async () => {
    orderService.validatePayment
      .mockRejectedValueOnce(new ConflictException('O pedido foi alterado por outra operação'));

    await expect(job.run()).resolves.toBe(1);
    expect(orderService.validatePayment).toHaveBeenCalledTimes(2);
  });
});
