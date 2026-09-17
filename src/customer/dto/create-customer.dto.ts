import { IsString, IsEmail, IsNotEmpty, IsOptional,
         IsDateString, MinLength, Matches } from 'class-validator';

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

}
