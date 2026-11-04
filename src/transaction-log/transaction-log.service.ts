import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionLog, TransactionOperation } from './transaction-log.entity';

export interface TransactionLogEntry {
  user: string;
  operation: TransactionOperation;
  entity: string;
  entityId?: string | number | null;
  action: string;
  data?: unknown;
}

// Campos que nunca são gravados no log
const SENSITIVE_KEYS = new Set(['password', 'confirmPassword', 'passwordHash', 'cardNumber', 'cvv', 'token']);

export function sanitize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitize);
  if (value instanceof Date) return value;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, inner]) =>
        [key, SENSITIVE_KEYS.has(key) ? '***' : sanitize(inner)],
      ),
    );
  }
  return value;
}

@Injectable()
export class TransactionLogService {

  private readonly logger = new Logger(TransactionLogService.name);

  constructor(
    @InjectRepository(TransactionLog)
    private logRepository: Repository<TransactionLog>,
  ) {}

  // Um erro ao gravar o log não desfaz a operação já concluída
  async record(entry: TransactionLogEntry): Promise<void> {
    try {
      await this.logRepository.save(this.logRepository.create({
        ...entry,
        entityId: entry.entityId === undefined || entry.entityId === null ? null : String(entry.entityId),
        data: sanitize(entry.data ?? null),
      }));
    } catch (error) {
      this.logger.error(`Falha ao registrar log de transação: ${(error as Error).message}`);
    }
  }

  async find(filter: { entity?: string; entityId?: string; limit?: number }): Promise<TransactionLog[]> {
    return this.logRepository.find({
      where: {
        ...(filter.entity ? { entity: filter.entity } : {}),
        ...(filter.entityId ? { entityId: filter.entityId } : {}),
      },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: Math.min(filter.limit ?? 100, 500),
    });
  }

}
