import { IsPositive, IsNumber, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DepositDto {
  @ApiProperty({ example: 100.0, minimum: 0.01 })
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @IsPositive({ message: 'Valor deve ser maior que zero' })
  @IsNotEmpty({ message: 'Valor é obrigatório' })
  amount: number;

  @ApiProperty({ example: 'Depósito inicial', required: false })
  @IsOptional()
  @IsString({ message: 'Descrição deve ser uma string' })
  description?: string;
}


