import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { NotificationService } from './notification.service';
import { Notification } from './notification.entity';
import { CustomerService } from '../customer/customer.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let notificationRepository: { find: jest.Mock; findOne: jest.Mock; save: jest.Mock };

  beforeEach(async () => {
    notificationRepository = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn(),
      save: jest.fn(async data => data),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        { provide: getRepositoryToken(Notification), useValue: notificationRepository },
        { provide: CustomerService, useValue: { findOne: jest.fn().mockResolvedValue({ id: 1 }) } },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
  });

  it('RN0046 - registra a notificação para o cliente na transação informada', async () => {
    const manager = { create: jest.fn((_entity, data) => data), save: jest.fn(async data => data) };

    await service.notify(manager as unknown as EntityManager, 1, 'Troca autorizada');

    expect(manager.save).toHaveBeenCalledWith({ customerId: 1, message: 'Troca autorizada' });
  });

  it('lista as notificações do cliente', async () => {
    await service.findAll(1);

    expect(notificationRepository.find).toHaveBeenCalledWith(expect.objectContaining({ where: { customerId: 1 } }));
  });

  it('marca como lida apenas notificação do próprio cliente', async () => {
    notificationRepository.findOne.mockResolvedValue({ id: 3, customerId: 1, isRead: false });

    await expect(service.markAsRead(1, 3)).resolves.toMatchObject({ isRead: true });
    expect(notificationRepository.findOne).toHaveBeenCalledWith({ where: { id: 3, customerId: 1 } });
  });

  it('notificação inexistente ou de outro cliente → NotFound', async () => {
    notificationRepository.findOne.mockResolvedValue(null);

    await expect(service.markAsRead(1, 3)).rejects.toThrow('Notificação não encontrada');
  });
});
