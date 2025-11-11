import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  cpf: z.string().min(11, 'CPF inválido'),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const depositSchema = z.object({
  amount: z.number().positive('Valor deve ser maior que zero'),
  description: z.string().optional(),
});

export const transferSchema = z.object({
  toUserId: z.string().uuid('ID do destinatário inválido'),
  amount: z.number().positive('Valor deve ser maior que zero'),
  description: z.string().optional(),
});

export const reverseSchema = z.object({
  reason: z.string().min(3, 'Motivo deve ter no mínimo 3 caracteres'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type DepositFormData = z.infer<typeof depositSchema>;
export type TransferFormData = z.infer<typeof transferSchema>;
export type ReverseFormData = z.infer<typeof reverseSchema>;


