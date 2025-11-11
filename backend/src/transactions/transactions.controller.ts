import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { DepositDto } from './dto/deposit.dto';
import { TransferDto } from './dto/transfer.dto';
import { ReverseDto } from './dto/reverse.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '@prisma/client';
import { UsersService } from '../users/users.service';

@ApiTags('transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionsController {
  constructor(
    private readonly transactionsService: TransactionsService,
    private readonly usersService: UsersService,
  ) {}

  @Post('deposit')
  @ApiOperation({ summary: 'Realizar depósito' })
  async deposit(
    @CurrentUser() user: User,
    @Body() depositDto: DepositDto,
  ) {
    const transaction = await this.transactionsService.deposit(
      user.id,
      depositDto,
    );
    const newBalance = await this.usersService.getBalance(user.id);
    return {
      message: 'Depósito realizado com sucesso',
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        status: transaction.status,
        description: transaction.description,
        createdAt: transaction.createdAt,
      },
      newBalance: Number(newBalance),
    };
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Realizar transferência' })
  async transfer(
    @CurrentUser() user: User,
    @Body() transferDto: TransferDto,
  ) {
    const transactions = await this.transactionsService.transfer(
      user.id,
      transferDto,
    );
    return {
      message: 'Transferência realizada com sucesso',
      transactions: transactions.map((t) => ({
        id: t.id,
        type: t.type,
        amount: Number(t.amount),
        status: t.status,
        description: t.description,
        createdAt: t.createdAt,
      })),
    };
  }

  @Post(':id/reverse')
  @ApiOperation({ summary: 'Reverter transação' })
  async reverse(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() reverseDto: ReverseDto,
  ) {
    await this.transactionsService.reverse(id, reverseDto, user.id);
    return { message: 'Transaction reversed successfully' };
  }

  @Get()
  @ApiOperation({ summary: 'Histórico de transações (paginado)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.transactionsService.findAll(user.id, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalhes de uma transação' })
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transactionsService.findOne(id, user.id);
  }
}

