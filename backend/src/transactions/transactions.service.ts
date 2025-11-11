import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { TransactionsRepository } from './transactions.repository';
import { UsersRepository } from '../users/users.repository';
import { Transaction, TransactionType, TransactionStatus } from '@prisma/client';
import { DepositDto } from './dto/deposit.dto';
import { TransferDto } from './dto/transfer.dto';
import { ReverseDto } from './dto/reverse.dto';

@Injectable()
export class TransactionsService {
  constructor(
    private transactionsRepository: TransactionsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async deposit(userId: string, depositDto: DepositDto): Promise<Transaction> {
    return this.transactionsRepository.executeTransaction(async (tx) => {
      const user = await this.usersRepository.findByIdInTransaction(tx, userId);

      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      const currentBalance = Number(user.balance);
      const newBalance = currentBalance + depositDto.amount;

      await this.usersRepository.updateBalanceInTransaction(
        tx,
        userId,
        newBalance,
      );

      const transaction = await this.transactionsRepository.createInTransaction(
        tx,
        {
          type: TransactionType.DEPOSIT,
          amount: depositDto.amount,
          toUser: {
            connect: { id: userId },
          },
          status: TransactionStatus.COMPLETED,
          description: depositDto.description,
        },
      );

      return transaction;
    });
  }

  async transfer(
    fromUserId: string,
    transferDto: TransferDto,
  ): Promise<Transaction[]> {
    return this.transactionsRepository.executeTransaction(async (tx) => {
      const fromUser = await this.usersRepository.findByIdInTransaction(
        tx,
        fromUserId,
      );

      const toUser = await this.usersRepository.findByIdInTransaction(
        tx,
        transferDto.toUserId,
      );

      if (!fromUser) {
        throw new NotFoundException('Usuário remetente não encontrado');
      }

      if (!toUser) {
        throw new NotFoundException('Usuário destinatário não encontrado');
      }

      if (fromUserId === transferDto.toUserId) {
        throw new BadRequestException(
          'Você não pode transferir dinheiro para si mesmo',
        );
      }

      const currentBalance = Number(fromUser.balance);
      if (currentBalance < transferDto.amount) {
        throw new BadRequestException(
          `Saldo insuficiente. Seu saldo atual é R$ ${currentBalance.toFixed(2)}`,
        );
      }

      const fromUserNewBalance = currentBalance - transferDto.amount;
      const toUserBalance = Number(toUser.balance);
      const toUserNewBalance = toUserBalance + transferDto.amount;

      await this.usersRepository.updateBalanceInTransaction(
        tx,
        fromUserId,
        fromUserNewBalance,
      );

      const outTransaction = await this.transactionsRepository.createInTransaction(
        tx,
        {
          type: TransactionType.TRANSFER_OUT,
          amount: transferDto.amount,
          fromUser: {
            connect: { id: fromUserId },
          },
          toUser: {
            connect: { id: transferDto.toUserId },
          },
          status: TransactionStatus.COMPLETED,
          description: transferDto.description,
        },
      );

      await this.usersRepository.updateBalanceInTransaction(
        tx,
        transferDto.toUserId,
        toUserNewBalance,
      );

      const inTransaction = await this.transactionsRepository.createInTransaction(
        tx,
        {
          type: TransactionType.TRANSFER_IN,
          amount: transferDto.amount,
          fromUser: {
            connect: { id: fromUserId },
          },
          toUser: {
            connect: { id: transferDto.toUserId },
          },
          status: TransactionStatus.COMPLETED,
          description: transferDto.description,
        },
      );

      return [outTransaction, inTransaction];
    });
  }

  async reverse(
    transactionId: string,
    reverseDto: ReverseDto,
    userId: string,
  ): Promise<void> {
    return this.transactionsRepository.executeTransaction(async (tx) => {
      const transaction = await this.transactionsRepository.findByIdInTransaction(
        tx,
        transactionId,
      );

      if (!transaction) {
        throw new NotFoundException('Transação não encontrada');
      }

      if (transaction.status === TransactionStatus.REVERSED) {
        throw new BadRequestException('Esta transação já foi estornada');
      }

      if (transaction.type === TransactionType.DEPOSIT) {
        if (transaction.toUserId !== userId) {
          throw new BadRequestException(
            'Você só pode estornar seus próprios depósitos',
          );
        }

        const user = await this.usersRepository.findByIdInTransaction(
          tx,
          transaction.toUserId!,
        );

        if (!user) {
          throw new NotFoundException('Usuário não encontrado');
        }

        const currentBalance = Number(user.balance);
        const newBalance = currentBalance - Number(transaction.amount);

        if (newBalance < 0) {
          throw new BadRequestException(
            `Não é possível estornar: seu saldo ficaria negativo (R$ ${newBalance.toFixed(2)})`,
          );
        }

        await this.usersRepository.updateBalanceInTransaction(
          tx,
          transaction.toUserId!,
          newBalance,
        );
      } else if (transaction.type === TransactionType.TRANSFER_OUT) {
        if (transaction.fromUserId !== userId) {
          throw new BadRequestException(
            'Você só pode estornar suas próprias transferências',
          );
        }

        const fromUser = await this.usersRepository.findByIdInTransaction(
          tx,
          transaction.fromUserId!,
        );

        const toUser = await this.usersRepository.findByIdInTransaction(
          tx,
          transaction.toUserId!,
        );

        if (!fromUser) {
          throw new NotFoundException('Usuário remetente não encontrado');
        }

        if (!toUser) {
          throw new NotFoundException('Usuário destinatário não encontrado');
        }

        const toUserBalance = Number(toUser.balance);
        if (toUserBalance < Number(transaction.amount)) {
          throw new BadRequestException(
            `Não é possível estornar: o destinatário não possui saldo suficiente (saldo atual: R$ ${toUserBalance.toFixed(2)})`,
          );
        }

        const fromUserNewBalance =
          Number(fromUser.balance) + Number(transaction.amount);
        const toUserNewBalance = toUserBalance - Number(transaction.amount);

        await this.usersRepository.updateBalanceInTransaction(
          tx,
          transaction.fromUserId!,
          fromUserNewBalance,
        );

        await this.usersRepository.updateBalanceInTransaction(
          tx,
          transaction.toUserId!,
          toUserNewBalance,
        );
      } else {
        throw new BadRequestException(
          'Não é possível estornar transações de recebimento. Solicite o estorno ao remetente',
        );
      }

      await this.transactionsRepository.updateStatusInTransaction(
        tx,
        transactionId,
        TransactionStatus.REVERSED,
      );

      await this.transactionsRepository.createReversalInTransaction(
        tx,
        transactionId,
        reverseDto.reason,
      );
    });
  }

  async findAll(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ transactions: Transaction[]; total: number }> {
    return this.transactionsRepository.findAll(userId, page, limit);
  }

  async findOne(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findById(id);

    if (!transaction) {
      throw new NotFoundException('Transação não encontrada');
    }

    if (
      transaction.fromUserId !== userId &&
      transaction.toUserId !== userId
    ) {
      throw new BadRequestException(
        'Você não tem permissão para acessar esta transação',
      );
    }

    return transaction;
  }
}
