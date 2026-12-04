import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateCustomerDto } from './create-customer.dto';

// Telefones e endereços são alterados pelas próprias rotas (RNF0034), não pela alteração do cliente
export class UpdateCustomerDto extends PartialType(
  OmitType(CreateCustomerDto, ['phone', 'billingAddress', 'deliveryAddress'] as const),
) {}
