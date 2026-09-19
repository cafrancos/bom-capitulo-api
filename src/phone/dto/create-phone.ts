import { IsString, IsNotEmpty, Length, Matches } from 'class-validator';

export class CreatePhoneDto {

  //Tipo do telefone
  @IsString({ message: 'Tipo deve ser um texto' })
  @IsNotEmpty({ message: 'Tipo é obrigatório. Ex: Celular, Residencial, Comercial' })
  type: string;

  //DDD
  @IsString({ message: 'DDD deve ser um texto' })
  @IsNotEmpty({ message: 'DDD é obrigatório' })
  @Length(2, 3, { message: 'DDD deve ter 2 ou 3 dígitos' })
  @Matches(/^[0-9]+$/, { message: 'DDD deve conter apenas números' })
  areaCode: string;

  //Número
  @IsString({ message: 'Número deve ser um texto' })
  @IsNotEmpty({ message: 'Número é obrigatório' })
  @Length(8, 9, { message: 'Número deve ter 8 ou 9 dígitos' })
  @Matches(/^[0-9]+$/, { message: 'Número deve conter apenas números' })
  number: string;

}
