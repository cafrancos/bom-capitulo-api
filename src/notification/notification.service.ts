import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { CustomerService } from '../customer/customer.service';

@Injectable()
export class NotificationService {

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    private customerService: CustomerService,
  ) {}

  // Registra uma notificação para o cliente (dentro da transação de quem notifica)
  async notify(manager: EntityManager, customerId: number, message: string): Promise<Notification> {
    return manager.save(manager.create(Notification, { customerId, message }));
  }

  // Notificações do cliente, mais recentes primeiro
  async findAll(customerId: number): Promise<Notification[]> {
    await this.customerService.findOne(customerId);
    return this.notificationRepository.find({
      where: { customerId },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  async markAsRead(customerId: number, id: number): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id, customerId } });
    if (!notification) {
      throw new NotFoundException('Notificação não encontrada');
    }
    notification.isRead = true;
    return this.notificationRepository.save(notification);
  }

}
