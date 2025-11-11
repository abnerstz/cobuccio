import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { User, Prisma } from '@prisma/client';

describe('UsersService', () => {
  let service: UsersService;
  let repository: UsersRepository;

  const mockRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByCpf: jest.fn(),
    updateBalance: jest.fn(),
    findAllExcept: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<UsersRepository>(UsersRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });


  describe('findOne', () => {
    it('deve retornar um usuário existente', async () => {
      const userId = 'user-id';
      const user = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
        cpf: '12345678900',
        password: 'hashedPassword',
        balance: new Prisma.Decimal(100),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockRepository.findById.mockResolvedValue(user);

      const result = await service.findOne(userId);

      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(user);
    });

    it('deve lançar NotFoundException se usuário não existe', async () => {
      const userId = 'non-existent-id';

      mockRepository.findById.mockResolvedValue(null);

      await expect(service.findOne(userId)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(userId)).rejects.toThrow(
        'Usuário não encontrado',
      );
    });
  });


  describe('getBalance', () => {
    it('deve retornar o saldo do usuário', async () => {
      const userId = 'user-id';
      const user = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
        cpf: '12345678900',
        password: 'hashedPassword',
        balance: new Prisma.Decimal(150),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockRepository.findById.mockResolvedValue(user);

      const result = await service.getBalance(userId);

      expect(result).toBe(150);
    });

    it('deve lançar NotFoundException se usuário não existe', async () => {
      const userId = 'non-existent-id';

      mockRepository.findById.mockResolvedValue(null);

      await expect(service.getBalance(userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAllExcept', () => {
    it('deve retornar todos os usuários exceto o especificado', async () => {
      const excludeUserId = 'user-1';
      const users = [
        {
          id: 'user-2',
          email: 'user2@example.com',
          name: 'User 2',
          cpf: '11111111111',
          balance: new Prisma.Decimal(100),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'user-3',
          email: 'user3@example.com',
          name: 'User 3',
          cpf: '22222222222',
          balance: new Prisma.Decimal(200),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ] as Omit<User, 'password'>[];

      mockRepository.findAllExcept.mockResolvedValue(users);

      const result = await service.findAllExcept(excludeUserId);

      expect(mockRepository.findAllExcept).toHaveBeenCalledWith(excludeUserId);
      expect(result).toEqual(users);
      expect(result.length).toBe(2);
      expect(result.every((u) => u.id !== excludeUserId)).toBe(true);
    });
  });
});

