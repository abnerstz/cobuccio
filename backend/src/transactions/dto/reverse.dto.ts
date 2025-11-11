import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReverseDto {
  @ApiProperty({ example: 'Erro no pagamento', minLength: 3 })
  @IsString({ message: 'Motivo deve ser uma string' })
  @IsNotEmpty({ message: 'Motivo é obrigatório' })
  @MinLength(3, { message: 'Motivo deve ter no mínimo 3 caracteres' })
  reason: string;
}


