import { IsNotEmpty, IsString } from 'class-validator';

export class AdminLoginDto {
  @IsString({ message: 'Usuário deve ser um texto' })
  @IsNotEmpty({ message: 'Informe o usuário' })
  username: string;

  @IsString({ message: 'Senha deve ser um texto' })
  @IsNotEmpty({ message: 'Informe a senha' })
  password: string;
}
