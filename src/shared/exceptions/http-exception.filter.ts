import { Request, Response } from 'express';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';


const DEFAULT_ERROR_MESSAGE = 'Internal server error';
const UNKNOWN_ERROR_MESSAGE = 'Unknown error';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = this.getHttpStatus(exception);
    const message = this.getErrorMessage(exception);

    this.logError(status, request, exception);
    this.sendErrorResponse(response, status, request.url, message);
  }

  private getHttpStatus(exception: unknown): number {
    return exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getErrorMessage(exception: unknown): any {
    return exception instanceof HttpException
      ? exception.getResponse()
      : DEFAULT_ERROR_MESSAGE;
  }

  private logError(status: number, request: Request, exception: unknown): void {
    const errorStack = exception instanceof Error ? exception.stack : UNKNOWN_ERROR_MESSAGE;
    this.logger.error(`Error ${status}: ${request.method} ${request.url}`, errorStack);
  }

  private sendErrorResponse(
    response: Response,
    status: number,
    path: string,
    message: any,
  ): void {
    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path,
      message,
    });
  }
}

