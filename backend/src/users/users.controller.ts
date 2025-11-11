import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('balance')
  @ApiOperation({ summary: 'Consultar saldo atual' })
  async getBalance(@CurrentUser() user: User) {
    const balance = await this.usersService.getBalance(user.id);
    return { balance: Number(balance) };
  }

  @Get('me')
  @ApiOperation({ summary: 'Obter dados do usuário atual' })
  async getCurrentUser(@CurrentUser() user: User) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      balance: Number(user.balance),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os usuários (exceto o atual)' })
  async findAll(@CurrentUser() user: User) {
    const users = await this.usersService.findAllExcept(user.id);
    return { users };
  }
}

