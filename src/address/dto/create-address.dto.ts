import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreateAddressDto {

  
  @IsString({ message: 'Nome identificador deve ser um texto' })
  @IsNotEmpty({ message: 'Nome identificador é obrigatório' })
  identifierName: string;


  @IsString({ message: 'Tipo de residência deve ser um texto' })
  @IsNotEmpty({ message: 'Tipo de residência é obrigatório' })
  residenceType: string;

  
  @IsString({ message: 'Tipo de logradouro deve ser um texto' })
  @IsNotEmpty({ message: 'Tipo de logradouro é obrigatório' })
  streetType: string;

  
  @IsString({ message: 'Logradouro deve ser um texto' })
  @IsNotEmpty({ message: 'Logradouro é obrigatório' })
  street: string;

  
  @IsString({ message: 'Número deve ser um texto' })
  @IsNotEmpty({ message: 'Número é obrigatório' })
  number: string;

  
  @IsString({ message: 'Bairro deve ser um texto' })
  @IsNotEmpty({ message: 'Bairro é obrigatório' })
  neighborhood: string;

 
  @IsString({ message: 'CEP deve ser um texto' })
  @IsNotEmpty({ message: 'CEP é obrigatório' })
  zipCode: string;

  
  @IsString({ message: 'Cidade deve ser um texto' })
  @IsNotEmpty({ message: 'Cidade é obrigatória' })
  city: string;

  
  @IsString({ message: 'Estado deve ser um texto' })
  @IsNotEmpty({ message: 'Estado é obrigatório' })
  @Length(2, 2, { message: 'Estado deve ter 2 caracteres. Ex: SP' })
  state: string;

  
  @IsString({ message: 'País deve ser um texto' })
  @IsNotEmpty({ message: 'País é obrigatório' })
  country: string;

 
  @IsOptional()
  @IsString({ message: 'Observações deve ser um texto' })
  notes?: string;

  //
  @IsOptional()
@IsString({ message: 'Complemento deve ser um texto' })
complement?: string;

}

