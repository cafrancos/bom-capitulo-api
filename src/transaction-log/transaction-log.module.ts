import { Global, Module, Controller, Get, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionLog } from './transaction-log.entity';
import { TransactionLogService } from './transaction-log.service';
import { TransactionLogInterceptor } from './transaction-log.interceptor';
import { AdminGuard } from '../auth/admin.guard';

// RNF0012 - consulta do log de transações pelo administrador (?entity=orders&entityId=10)
@Controller('admin/transaction-logs')
@UseGuards(AdminGuard)
export class TransactionLogController {
  constructor(private readonly logService: TransactionLogService) {}

  @Get()
  find(
    @Query('entity') entity?: string,
    @Query('entityId') entityId?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.logService.find({ entity, entityId, limit });
  }

}

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([TransactionLog])],
  controllers: [TransactionLogController],
  providers: [
    TransactionLogService,
    { provide: APP_INTERCEPTOR, useClass: TransactionLogInterceptor },
  ],
  exports: [TransactionLogService],
})
export class TransactionLogModule {}
