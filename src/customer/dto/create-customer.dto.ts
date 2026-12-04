import { IsString, IsEmail, IsNotEmpty, IsOptional,
         IsDateString, MinLength, Matches, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { OmitType } from '@nestjs/mapped-types';
import { CreatePhoneDto } from '../../phone/dto/create-phone';
import { CreateAddressDto } from '../../address/dto/create-address.dto';

// Endereço informado no cadastro: o nome é definido pela API ("Cobrança" ou "Entrega")
export class CustomerAddressDto extends OmitType(CreateAddressDto, ['identifierName'] as const) {}

export class CreateCustomerDto {

  @IsString({ message: 'Nome deve ser um texto' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty({ message: 'E-mail é obrigatório' })
  email: string;

  @IsString({ message: 'CPF deve ser um texto' })
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  cpf: string;

  @IsString({ message: 'Gênero deve ser um texto' })
  @IsNotEmpty({ message: 'Gênero é obrigatório' })
  gender: string;

  @IsDateString({}, { message: 'Data de nascimento inválida. Use o formato YYYY-MM-DD' })
  @IsNotEmpty({ message: 'Data de nascimento é obrigatória' })
  birthDate: string;

  @IsString({ message: 'Senha deve ser um texto' })
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message: 'Senha deve conter letra maiúscula, minúscula, número e caractere especial',
  })
  password: string;

  @IsString({ message: 'Confirmação de senha deve ser um texto' })
  @IsNotEmpty({ message: 'Confirmação de senha é obrigatória' })
  confirmPassword: string;

  // RN0026 - telefone obrigatório (tipo, DDD e número)
  @IsNotEmpty({ message: 'Telefone é obrigatório' })
  @ValidateNested()
  @Type(() => CreatePhoneDto)
  phone: CreatePhoneDto;

  // RN0021 - ao menos um endereço de cobrança
  @IsNotEmpty({ message: 'Endereço de cobrança é obrigatório' })
  @ValidateNested()
  @Type(() => CustomerAddressDto)
  billingAddress: CustomerAddressDto;

  // RN0022 - ao menos um endereço de entrega
  @IsNotEmpty({ message: 'Endereço de entrega é obrigatório' })
  @ValidateNested()
  @Type(() => CustomerAddressDto)
  deliveryAddress: CustomerAddressDto;

}
