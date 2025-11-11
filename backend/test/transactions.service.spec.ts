import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { TransactionsService } from '../src/transactions/transactions.service';
import { TransactionsRepository } from '../src/transactions/transactions.repository';
import { UsersRepository } from '../src/users/users.repository';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
  User,
  Prisma,
} from '@prisma/client';

describe('TransactionsService - Regras de Negócio', () => {
  let service: TransactionsService;
  let transactionsRepository: TransactionsRepository;
  let usersRepository: UsersRepository;

  const mockTransactionsRepository = {
    executeTransaction: jest.fn(),
    createInTransaction: jest.fn(),
    findById: jest.fn(),
    findByIdInTransaction: jest.fn(),
    findAll: jest.fn(),
    updateStatusInTransaction: jest.fn(),
    createReversalInTransaction: jest.fn(),
  };

  const mockUsersRepository = {
    findByIdInTransaction: jest.fn(),
    updateBalanceInTransaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: TransactionsRepository,
          useValue: mockTransactionsRepository,
        },
        {
          provide: UsersRepository,
          useValue: mockUsersRepository,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    transactionsRepository = module.get<TransactionsRepository>(
      TransactionsRepository,
    );
    usersRepository = module.get<UsersRepository>(UsersRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('deposit', () => {
    it('deve adicionar valor ao saldo mesmo quando saldo é negativo', async () => {
      const userId = 'user-id';
      const depositDto = { amount: 100 };
      const user = {
        id: userId,
        balance: new Prisma.Decimal(-50),
        name: 'Test User',
        email: 'test@test.com',
        password: 'hashed',
        cpf: '12345678900',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      const transaction = {
        id: 'transaction-id',
        type: TransactionType.DEPOSIT,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        createdAt: new Date(),
        fromUserId: null,
        toUserId: userId,
        description: null,
      } as Transaction;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockUsersRepository.findByIdInTransaction.mockResolvedValue(user);
          mockUsersRepository.updateBalanceInTransaction.mockResolvedValue({
            ...user,
            balance: new Prisma.Decimal(50),
          });
          mockTransactionsRepository.createInTransaction.mockResolvedValue(
            transaction,
          );
          return callback({});
        },
      );

      await service.deposit(userId, depositDto);

      expect(
        mockUsersRepository.updateBalanceInTransaction,
      ).toHaveBeenCalledWith({}, userId, 50);
    });

    it('deve lançar erro se usuário não existe', async () => {
      const userId = 'non-existent-id';
      const depositDto = { amount: 100 };

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockUsersRepository.findByIdInTransaction.mockResolvedValue(null);
          return callback({});
        },
      );

      await expect(service.deposit(userId, depositDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('transfer', () => {
    it('deve impedir transferência para si mesmo', async () => {
      const userId = 'user-id';
      const transferDto = {
        toUserId: userId,
        amount: 50,
      };

      const user = {
        id: userId,
        balance: new Prisma.Decimal(100),
        name: 'Test User',
        email: 'test@test.com',
        password: 'hashed',
        cpf: '12345678900',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockUsersRepository.findByIdInTransaction.mockResolvedValue(user);
          return callback({});
        },
      );

      await expect(service.transfer(userId, transferDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.transfer(userId, transferDto)).rejects.toThrow(
        'Você não pode transferir dinheiro para si mesmo',
      );
    });

    it('deve validar saldo insuficiente antes de transferir', async () => {
      const fromUserId = 'from-user-id';
      const toUserId = 'to-user-id';
      const transferDto = {
        toUserId,
        amount: 150,
      };

      const fromUser = {
        id: fromUserId,
        balance: new Prisma.Decimal(100),
        name: 'From User',
        email: 'from@test.com',
        password: 'hashed',
        cpf: '11111111111',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      const toUser = {
        id: toUserId,
        balance: new Prisma.Decimal(50),
        name: 'To User',
        email: 'to@test.com',
        password: 'hashed',
        cpf: '22222222222',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockUsersRepository.findByIdInTransaction
            .mockResolvedValueOnce(fromUser)
            .mockResolvedValueOnce(toUser);
          return callback({});
        },
      );

      await expect(service.transfer(fromUserId, transferDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.transfer(fromUserId, transferDto)).rejects.toThrow(
        'Saldo insuficiente',
      );
    });

    it('deve criar duas transações (saída e entrada) em transferência', async () => {
      const fromUserId = 'from-user-id';
      const toUserId = 'to-user-id';
      const transferDto = {
        toUserId,
        amount: 50,
      };

      const fromUser = {
        id: fromUserId,
        balance: new Prisma.Decimal(100),
        name: 'From User',
        email: 'from@test.com',
        password: 'hashed',
        cpf: '11111111111',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      const toUser = {
        id: toUserId,
        balance: new Prisma.Decimal(50),
        name: 'To User',
        email: 'to@test.com',
        password: 'hashed',
        cpf: '22222222222',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      const outTransaction = {
        id: 'out-transaction-id',
        type: TransactionType.TRANSFER_OUT,
        amount: new Prisma.Decimal(50),
        status: TransactionStatus.COMPLETED,
        createdAt: new Date(),
        fromUserId: fromUserId,
        toUserId: toUserId,
        description: null,
      } as Transaction;

      const inTransaction = {
        id: 'in-transaction-id',
        type: TransactionType.TRANSFER_IN,
        amount: new Prisma.Decimal(50),
        status: TransactionStatus.COMPLETED,
        createdAt: new Date(),
        fromUserId: fromUserId,
        toUserId: toUserId,
        description: null,
      } as Transaction;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockUsersRepository.findByIdInTransaction
            .mockResolvedValueOnce(fromUser)
            .mockResolvedValueOnce(toUser);
          mockUsersRepository.updateBalanceInTransaction.mockResolvedValue(
            fromUser,
          );
          mockTransactionsRepository.createInTransaction
            .mockResolvedValueOnce(outTransaction)
            .mockResolvedValueOnce(inTransaction);
          return callback({});
        },
      );

      const result = await service.transfer(fromUserId, transferDto);

      expect(result).toHaveLength(2);
      expect(result[0].type).toBe(TransactionType.TRANSFER_OUT);
      expect(result[1].type).toBe(TransactionType.TRANSFER_IN);
      expect(
        mockUsersRepository.updateBalanceInTransaction,
      ).toHaveBeenCalledTimes(2);
    });
  });

  describe('reverse', () => {
    it('deve impedir estorno de depósito que deixaria saldo negativo', async () => {
      const transactionId = 'transaction-id';
      const userId = 'user-id';
      const reverseDto = { reason: 'Test reversal' };

      const transaction = {
        id: transactionId,
        type: TransactionType.DEPOSIT,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        toUserId: userId,
        fromUserId: null,
        createdAt: new Date(),
        description: null,
      } as Transaction;

      const user = {
        id: userId,
        balance: new Prisma.Decimal(50),
        name: 'Test User',
        email: 'test@test.com',
        password: 'hashed',
        cpf: '12345678900',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockTransactionsRepository.findByIdInTransaction.mockResolvedValue(
            transaction,
          );
          mockUsersRepository.findByIdInTransaction.mockResolvedValue(user);
          return callback({});
        },
      );

      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow('saldo ficaria negativo');
    });

    it('deve impedir estorno de transferência se destinatário não tem saldo suficiente', async () => {
      const transactionId = 'transaction-id';
      const fromUserId = 'from-user-id';
      const toUserId = 'to-user-id';
      const reverseDto = { reason: 'Test reversal' };

      const transaction = {
        id: transactionId,
        type: TransactionType.TRANSFER_OUT,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        fromUserId: fromUserId,
        toUserId: toUserId,
        createdAt: new Date(),
        description: null,
      } as Transaction;

      const fromUser = {
        id: fromUserId,
        balance: new Prisma.Decimal(50),
        name: 'From User',
        email: 'from@test.com',
        password: 'hashed',
        cpf: '11111111111',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      const toUser = {
        id: toUserId,
        balance: new Prisma.Decimal(50),
        name: 'To User',
        email: 'to@test.com',
        password: 'hashed',
        cpf: '22222222222',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockTransactionsRepository.findByIdInTransaction.mockResolvedValue(
            transaction,
          );
          mockUsersRepository.findByIdInTransaction
            .mockResolvedValueOnce(fromUser)
            .mockResolvedValueOnce(toUser);
          return callback({});
        },
      );

      await expect(
        service.reverse(transactionId, reverseDto, fromUserId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.reverse(transactionId, reverseDto, fromUserId),
      ).rejects.toThrow('não possui saldo suficiente');
    });

    it('deve impedir estorno de transação já revertida', async () => {
      const transactionId = 'transaction-id';
      const userId = 'user-id';
      const reverseDto = { reason: 'Test reversal' };

      const transaction = {
        id: transactionId,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.REVERSED,
        amount: new Prisma.Decimal(100),
        fromUserId: null,
        toUserId: userId,
        createdAt: new Date(),
        description: null,
      } as Transaction;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockTransactionsRepository.findByIdInTransaction.mockResolvedValue(
            transaction,
          );
          return callback({});
        },
      );

      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow('já foi estornada');
    });

    it('deve impedir estorno de depósito de outro usuário', async () => {
      const transactionId = 'transaction-id';
      const ownerUserId = 'owner-id';
      const unauthorizedUserId = 'unauthorized-id';
      const reverseDto = { reason: 'Test reversal' };

      const transaction = {
        id: transactionId,
        type: TransactionType.DEPOSIT,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        toUserId: ownerUserId,
        fromUserId: null,
        createdAt: new Date(),
        description: null,
      } as Transaction;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockTransactionsRepository.findByIdInTransaction.mockResolvedValue(
            transaction,
          );
          return callback({});
        },
      );

      await expect(
        service.reverse(transactionId, reverseDto, unauthorizedUserId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.reverse(transactionId, reverseDto, unauthorizedUserId),
      ).rejects.toThrow('só pode estornar seus próprios depósitos');
    });

    it('deve impedir estorno de transação de recebimento', async () => {
      const transactionId = 'transaction-id';
      const userId = 'user-id';
      const reverseDto = { reason: 'Test reversal' };

      const transaction = {
        id: transactionId,
        type: TransactionType.TRANSFER_IN,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        fromUserId: 'other-user-id',
        toUserId: userId,
        createdAt: new Date(),
        description: null,
      } as Transaction;

      mockTransactionsRepository.executeTransaction.mockImplementation(
        async (callback) => {
          mockTransactionsRepository.findByIdInTransaction.mockResolvedValue(
            transaction,
          );
          return callback({});
        },
      );

      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.reverse(transactionId, reverseDto, userId),
      ).rejects.toThrow('Não é possível estornar transações de recebimento');
    });
  });

  describe('findOne', () => {
    it('deve impedir acesso a transação de outro usuário', async () => {
      const transactionId = 'transaction-id';
      const unauthorizedUserId = 'unauthorized-id';

      const transaction = {
        id: transactionId,
        type: TransactionType.DEPOSIT,
        amount: new Prisma.Decimal(100),
        status: TransactionStatus.COMPLETED,
        fromUserId: null,
        toUserId: 'other-user-id',
        createdAt: new Date(),
        description: null,
      } as Transaction;

      mockTransactionsRepository.findById.mockResolvedValue(transaction);

      await expect(
        service.findOne(transactionId, unauthorizedUserId),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.findOne(transactionId, unauthorizedUserId),
      ).rejects.toThrow('não tem permissão para acessar esta transação');
    });
  });
});
