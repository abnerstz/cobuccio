import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
  TransactionReversal,
  Prisma,
} from '@prisma/client';

export interface TransactionWithRelations extends Transaction {
  fromUser?: any;
  toUser?: any;
  reversal?: TransactionReversal | null;
}

@Injectable()
export class TransactionsRepository {
  constructor(private prisma: PrismaService) {}

  async create(
    data: Prisma.TransactionCreateInput,
  ): Promise<TransactionWithRelations> {
    return this.prisma.transaction.create({
      data,
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async createInTransaction(
    tx: Prisma.TransactionClient,
    data: Prisma.TransactionCreateInput,
  ): Promise<TransactionWithRelations> {
    return tx.transaction.create({
      data,
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async findById(id: string): Promise<TransactionWithRelations | null> {
    return this.prisma.transaction.findUnique({
      where: { id },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async findByIdInTransaction(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<TransactionWithRelations | null> {
    return tx.transaction.findUnique({
      where: { id },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async findAll(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ transactions: TransactionWithRelations[]; total: number }> {
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: {
          OR: [{ fromUserId: userId }, { toUserId: userId }],
        },
        include: {
          fromUser: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          toUser: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          reversal: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: (page - 1) * limit,
      }),
      this.prisma.transaction.count({
        where: {
          OR: [{ fromUserId: userId }, { toUserId: userId }],
        },
      }),
    ]);

    return { transactions, total };
  }

  async updateStatus(
    id: string,
    status: TransactionStatus,
  ): Promise<TransactionWithRelations> {
    return this.prisma.transaction.update({
      where: { id },
      data: { status },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async updateStatusInTransaction(
    tx: Prisma.TransactionClient,
    id: string,
    status: TransactionStatus,
  ): Promise<TransactionWithRelations> {
    return tx.transaction.update({
      where: { id },
      data: { status },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reversal: true,
      },
    });
  }

  async createReversal(
    transactionId: string,
    reason: string,
  ): Promise<TransactionReversal> {
    return this.prisma.transactionReversal.create({
      data: {
        transactionId,
        reason,
      },
    });
  }

  async createReversalInTransaction(
    tx: Prisma.TransactionClient,
    transactionId: string,
    reason: string,
  ): Promise<TransactionReversal> {
    return tx.transactionReversal.create({
      data: {
        transactionId,
        reason,
      },
    });
  }

  async executeTransaction<T>(
    callback: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(callback);
  }
}

