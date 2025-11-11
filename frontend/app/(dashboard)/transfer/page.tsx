'use client';

import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { transferSchema, TransferFormData } from '@/lib/validations';
import { useTransfer } from '@/hooks/useTransactions';
import { useUsers } from '@/hooks/useUsers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function TransferPage() {
  const router = useRouter();
  const { data: usersData, isLoading: isLoadingUsers } = useUsers();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      toUserId: '',
      amount: 0,
      description: '',
    },
  });

  const { mutate: transfer, error, isSuccess } = useTransfer();

  const onSubmit = (data: TransferFormData) => {
    transfer(data, {
      onSuccess: () => {
        reset();
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      },
    });
  };

  const users = usersData?.users || [];

  return (
    <div className="container max-w-md mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Transferir Dinheiro</CardTitle>
          <CardDescription>Envie dinheiro para outro usuário</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>
                  {(error as any)?.response?.data?.message ||
                    'Erro ao realizar transferência. Tente novamente.'}
                </AlertDescription>
              </Alert>
            )}

            {isSuccess && (
              <Alert variant={'success' as any}>
                <AlertDescription>Transferência realizada com sucesso!</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="toUserId">Destinatário</Label>
              <Controller
                name="toUserId"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoadingUsers}
                  >
                    <SelectTrigger id="toUserId">
                      <SelectValue placeholder="Selecione um usuário" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.toUserId && (
                <p className="text-sm text-destructive">{errors.toUserId.message}</p>
              )}
            </div>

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
                placeholder="Adicione uma descrição para esta transferência"
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting || isLoadingUsers} className="w-full">
              {isSubmitting ? 'Processando...' : 'Transferir'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
