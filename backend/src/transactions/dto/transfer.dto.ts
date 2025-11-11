import { IsPositive, IsNumber, IsNotEmpty, IsUUID, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransferDto {
  @ApiProperty({ example: 'uuid-do-destinatario' })
  @IsUUID(undefined, { message: 'ID do destinatário deve ser um UUID válido' })
  @IsNotEmpty({ message: 'ID do destinatário é obrigatório' })
  toUserId: string;

  @ApiProperty({ example: 50.0, minimum: 0.01 })
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @IsPositive({ message: 'Valor deve ser maior que zero' })
  @IsNotEmpty({ message: 'Valor é obrigatório' })
  amount: number;

  @ApiProperty({ example: 'Transferência para pagamento', required: false })
  @IsOptional()
  @IsString({ message: 'Descrição deve ser uma string' })
  description?: string;
}


