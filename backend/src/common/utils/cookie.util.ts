import { Response } from 'express';

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  maxAge: number;
  path: string;
}

export const getCookieOptions = (maxAge: number): CookieOptions => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge,
    path: '/',
  };
};

export const setAccessTokenCookie = (res: Response, token: string): void => {
  const maxAge = 60 * 60 * 1000; // 1 hora
  const options = getCookieOptions(maxAge);
  res.cookie('access_token', token, options);
};

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 dias
  const options = getCookieOptions(maxAge);
  res.cookie('refresh_token', token, options);
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
};

