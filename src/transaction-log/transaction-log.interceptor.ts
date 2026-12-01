import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, mergeMap } from 'rxjs';
import { Request } from 'express';
import { TransactionLogService } from './transaction-log.service';
import { TransactionOperation } from './transaction-log.entity';

const OPERATIONS: Record<string, TransactionOperation> = {
  POST: 'INSERT', PUT: 'UPDATE', PATCH: 'UPDATE', DELETE: 'DELETE',
};

// Segmentos de rota que indicam uma ação sobre o recurso, e não o recurso em si
const ACTION_SEGMENTS = new Set([
  'admin', 'dispatch', 'deliver', 'authorize', 'receive', 'payment-validation', 'read', 'deactivate', 'entries', 'items',
  'inactivate', 'activate', 'auto-inactivation',
]);

// Ações enviadas por POST que alteram um registro existente
const UPDATE_ACTIONS = new Set(['payment-validation', 'entries', 'auto-inactivation']);

// Requisições POST que não alteram dados
const READ_ONLY_ROUTES = new Set(['/customers/login', '/admin/login']);

// RNF0012 - registra toda operação de escrita concluída com sucesso
@Injectable()
export class TransactionLogInterceptor implements NestInterceptor {

  constructor(private readonly logService: TransactionLogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const routePath: string | undefined = request.route?.path;
    if (!OPERATIONS[request.method] || !routePath || READ_ONLY_ROUTES.has(routePath)) {
      return next.handle();
    }
    // POST de uma ação sobre um registro existente (ex.: /payment-validation, /entries) é uma alteração
    const lastSegment = routePath.split('/').filter(Boolean).pop() ?? '';
    const operation: TransactionOperation = request.method === 'POST' && UPDATE_ACTIONS.has(lastSegment)
      ? 'UPDATE'
      : OPERATIONS[request.method];

    return next.handle().pipe(
      mergeMap(async result => {
        await this.logService.record({
          user: responsibleUser(routePath, request.params, result),
          operation,
          ...affectedEntity(routePath, request.params, result),
          action: `${request.method} ${request.originalUrl}`,
          data: { request: request.body ?? null, result: result ?? null },
        });
        return result;
      }),
    );
  }

}

function responsibleUser(routePath: string, params: Request['params'], result: unknown): string {
  // A validação do pagamento é um processo do sistema (RN0037), mesmo quando disparada manualmente
  if (routePath.endsWith('/payment-validation')) return 'sistema';
  if (routePath.startsWith('/admin')) return 'administrador';
  const customerId = params.customerId ?? (routePath.startsWith('/customers/:id') ? params.id : undefined);
  if (customerId) return `cliente #${customerId}`;
  if (routePath === '/customers') return `cliente #${idOf(result) ?? '?'} (cadastro)`;
  return 'anônimo';
}

// Recurso alterado: último segmento literal da rota que não seja uma ação (ex.: /customers/:c/orders/:o/exchanges)
function affectedEntity(routePath: string, params: Request['params'], result: unknown) {
  const segments = routePath.split('/').filter(Boolean);
  let index = -1;
  segments.forEach((segment, position) => {
    if (!segment.startsWith(':') && !ACTION_SEGMENTS.has(segment)) index = position;
  });
  const entity = index >= 0 ? segments[index] : 'unknown';
  const next = segments[index + 1];
  const entityId = next?.startsWith(':') ? String(params[next.slice(1)]) : idOf(result);
  return { entity, entityId: entityId ?? null };
}

function idOf(result: unknown): number | undefined {
  const id = (result as { id?: unknown } | null)?.id;
  return typeof id === 'number' ? id : undefined;
}
