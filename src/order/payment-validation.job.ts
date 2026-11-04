import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { Order } from './order.entity';
import { OrderStatus } from './order-status';
import { OrderService } from './order.service';
import { SettingsService } from '../settings/settings.service';
import { TransactionLogService } from '../transaction-log/transaction-log.service';

// Intervalo entre as verificações de compras aguardando validação
const CHECK_INTERVAL_MS = 2000;

// o sistema valida automaticamente o pagamento das compras EM PROCESSAMENTO,
@Injectable()
export class PaymentValidationJob implements OnApplicationBootstrap, OnApplicationShutdown {

  private readonly logger = new Logger(PaymentValidationJob.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private orderService: OrderService,
    private settingsService: SettingsService,
    private logService: TransactionLogService,
  ) {}

  onApplicationBootstrap() {
    if (process.env.PAYMENT_VALIDATION_AUTO === 'false') return;
    this.timer = setInterval(() => void this.run(), CHECK_INTERVAL_MS);
  }

  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
  }

  // Valida as compras pendentes; retorna quantas foram processadas
  async run(): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      const delaySeconds = await this.settingsService.getNumber('paymentValidationDelaySeconds');
      const pending = await this.orderRepository.find({
        where: {
          status: OrderStatus.PROCESSING,
          createdAt: Raw(column => `${column} <= now() - make_interval(secs => :delaySeconds)`, { delaySeconds }),
        },
        order: { createdAt: 'ASC' },
      });

      let processed = 0;
      for (const order of pending) {
        try {
          const validated = await this.orderService.validatePayment(order.id);
          await this.logService.record({
            user: 'sistema',
            operation: 'UPDATE',
            entity: 'orders',
            entityId: order.id,
            action: 'Validação automática do pagamento',
            data: { status: validated.status, statusReason: validated.statusReason },
          });
          processed++;
        } catch (error) {
          // Outra operação pode ter validado a compra no meio tempo
          this.logger.warn(`Compra #${order.id} não validada: ${(error as Error).message}`);
        }
      }
      return processed;
    } finally {
      this.running = false;
    }
  }

}
