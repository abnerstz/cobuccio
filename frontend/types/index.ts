export interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  amount: number;
  status: 'COMPLETED' | 'REVERSED';
  description?: string;
  fromUser?: User;
  toUser?: User;
  createdAt: string;
  reversal?: TransactionReversal;
}

export interface TransactionReversal {
  id: string;
  reason: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
}

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
  cpf: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface DepositDto {
  amount: number;
  description?: string;
}

export interface TransferDto {
  toUserId: string;
  amount: number;
  description?: string;
}

export interface ReverseDto {
  reason: string;
}


