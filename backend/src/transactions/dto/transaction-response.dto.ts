export class TransactionUserDto {
  id: string;
  name: string;
  email: string;
}

export class TransactionReversalDto {
  id: string;
  reason: string;
  createdAt: Date;
}

export class TransactionResponseDto {
  id: string;
  type: string;
  amount: number;
  status: string;
  description?: string;
  fromUser?: TransactionUserDto;
  toUser?: TransactionUserDto;
  createdAt: Date;
  reversal?: TransactionReversalDto;
}

