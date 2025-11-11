import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  private translateFieldName(field: string): string {
    const translations: Record<string, string> = {
      email: 'Email',
      password: 'Senha',
      name: 'Nome',
      cpf: 'CPF',
      amount: 'Valor',
      toUserId: 'Destinatário',
      description: 'Descrição',
      reason: 'Motivo',
    };
    return translations[field] || field;
  }

  private formatValidationErrors(errors: any[]): string[] {
    return errors.map((error) => {
      const field = this.translateFieldName(error.property);
      const constraints = Object.values(error.constraints || {});
      return constraints.length > 0
        ? `${field}: ${constraints.join(', ')}`
        : `${field}: valor inválido`;
    });
  }

  private handlePrismaError(error: Prisma.PrismaClientKnownRequestError): {
    status: number;
    message: string;
  } {
    switch (error.code) {
      case 'P2002':
        const field = error.meta?.target as string[];
        const fieldName = field?.[0] || 'campo';
        const translatedField = this.translateFieldName(fieldName);
        return {
          status: HttpStatus.CONFLICT,
          message: `Este ${translatedField.toLowerCase()} já está em uso`,
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Registro não encontrado',
        };
      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Referência inválida',
        };
      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Erro ao processar a solicitação',
        };
    }
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Erro interno do servidor. Tente novamente mais tarde';
    let errors: any = null;

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const prismaError = this.handlePrismaError(exception);
      status = prismaError.status;
      message = prismaError.message;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || 'Erro na requisição';

        if (exception instanceof BadRequestException && Array.isArray(responseObj.message)) {
          errors = this.formatValidationErrors(responseObj.message);
          message = 'Dados inválidos. Verifique os campos informados';
        }
      }
    } else if (exception instanceof Error) {
      message = 'Erro interno do servidor. Tente novamente mais tarde';
      this.logger.error(
        `Erro não tratado: ${exception.message}`,
        exception.stack,
      );
    }

    const errorResponse: any = {
      statusCode: status,
      message: Array.isArray(message) ? message.join(', ') : message,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    if (errors) {
      errorResponse.errors = errors;
    }

    if (process.env.NODE_ENV === 'development') {
      errorResponse.stack =
        exception instanceof Error ? exception.stack : undefined;
    }

    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
      exception instanceof Error ? exception.stack : JSON.stringify(exception),
    );

    response.status(status).json(errorResponse);
  }
}


