'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { depositSchema, DepositFormData } from '@/lib/validations';
import { useDeposit } from '@/hooks/useTransactions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function DepositPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: 0,
      description: '',
    },
  });

  const { mutate: deposit, error, isSuccess } = useDeposit();

  const onSubmit = (data: DepositFormData) => {
    deposit(data, {
      onSuccess: () => {
        reset();
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      },
    });
  };

  return (
    <div className="container max-w-md mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Depositar Dinheiro</CardTitle>
          <CardDescription>Adicione fundos à sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>
                  {(error as any)?.response?.data?.message ||
                    'Erro ao realizar depósito. Tente novamente.'}
                </AlertDescription>
              </Alert>
            )}

            {isSuccess && (
              <Alert variant={'success' as any}>
                <AlertDescription>Depósito realizado com sucesso!</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="amount">Valor</Label>
              <Input
                {...register('amount', { valueAsNumber: true })}
                type="number"
                id="amount"
                min="0.01"
                step="0.01"
                placeholder="0.00"
              />
              {errors.amount && (
                <p className="text-sm text-destructive">{errors.amount.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Textarea
                {...register('description')}
                id="description"
                rows={3}
                placeholder="Adicione uma descrição para este depósito"
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Processando...' : 'Depositar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
