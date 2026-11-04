import { Controller, Get, Patch, Param, ParseIntPipe } from '@nestjs/common';
import { NotificationService } from './notification.service';

@Controller('customers/:customerId/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // Notificações do cliente
  @Get()
  findAll(@Param('customerId', ParseIntPipe) customerId: number) {
    return this.notificationService.findAll(customerId);
  }

  // Marcar notificação como lida
  @Patch(':id/read')
  markAsRead(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificationService.markAsRead(customerId, id);
  }

}
