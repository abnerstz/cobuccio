import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '@prisma/client';
import {
  setAccessTokenCookie,
  setRefreshTokenCookie,
  clearAuthCookies,
} from '../common/utils/cookie.util';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UseGuards(ThrottlerGuard)
  @ApiOperation({ summary: 'Cadastro de usuário' })
  async register(@Body() registerDto: RegisterDto, @Res() res: Response) {
    const result = await this.authService.register(registerDto);
    setAccessTokenCookie(res, result.access_token);
    setRefreshTokenCookie(res, result.refresh_token);
    return res.json({
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        balance: Number(result.user.balance),
      },
    });
  }

  @Post('login')
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login' })
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    const result = await this.authService.login(loginDto);
    setAccessTokenCookie(res, result.access_token);
    setRefreshTokenCookie(res, result.refresh_token);
    return res.json({
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        balance: Number(result.user.balance),
      },
    });
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renovar token' })
  @ApiCookieAuth('refresh_token')
  async refresh(@CurrentUser() user: User, @Res() res: Response) {
    const tokens = await this.authService.refreshToken(user.id);
    setAccessTokenCookie(res, tokens.access_token);
    setRefreshTokenCookie(res, tokens.refresh_token);
    return res.json({ message: 'Tokens renovados com sucesso' });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout' })
  @ApiCookieAuth('access_token')
  async logout(@Res() res: Response) {
    clearAuthCookies(res);
    return res.json({ message: 'Logout realizado com sucesso' });
  }
}

