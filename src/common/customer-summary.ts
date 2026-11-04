import { Customer } from '../customer/customer.entity';

// Expõe apenas os dados de identificação do cliente nas consultas do administrador
export function withCustomerSummary<T extends { customer: Customer }>(entity: T) {
  const { id, name, email } = entity.customer;
  return { ...entity, customer: { id, name, email } };
}
