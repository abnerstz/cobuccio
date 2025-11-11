import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  async create(userData: Prisma.UserCreateInput): Promise<User> {
    return this.usersRepository.create(userData);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return this.usersRepository.findByCpf(cpf);
  }

  async updateBalance(userId: string, newBalance: number): Promise<void> {
    await this.usersRepository.updateBalance(userId, newBalance);
  }

  async getBalance(userId: string): Promise<number> {
    const user = await this.findOne(userId);
    return Number(user.balance);
  }

  async findAllExcept(excludeUserId: string): Promise<Omit<User, 'password'>[]> {
    return this.usersRepository.findAllExcept(excludeUserId);
  }
}
