import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async create(userData: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({
      data: userData,
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { cpf },
    });
  }

  async updateBalance(userId: string, newBalance: number): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { balance: newBalance },
    });
  }

  async updateBalanceInTransaction(
    tx: Prisma.TransactionClient,
    userId: string,
    newBalance: number,
  ): Promise<User> {
    return tx.user.update({
      where: { id: userId },
      data: { balance: newBalance },
    });
  }

  async findByIdInTransaction(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<User | null> {
    return tx.user.findUnique({
      where: { id },
    });
  }

  async findAllExcept(excludeUserId: string): Promise<Omit<User, 'password'>[]> {
    return this.prisma.user.findMany({
      where: {
        id: {
          not: excludeUserId,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        cpf: true,
        balance: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }
}

