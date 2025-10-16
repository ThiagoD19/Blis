import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const MASK_PLACEHOLDER = '***';
const MINIMUM_DOC_LENGTH = 4;
const LAST_CHARS_TO_SHOW = 4;

/**
 * Intercetor de Logging
 *
 * Segurança #5: ‘Logs’ com PII Ofuscada
 * - Registry todas as requisições
 * - Auxilia em auditoria e ‘debugging’
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const startTime = Date.now();

    const sanitizedBody = this.sanitizeData(body);

    this.logger.log(`Incoming Request: ${method} ${url} | Body: ${JSON.stringify(sanitizedBody)}`);

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - startTime;
        this.logger.log(`Request Completed: ${method} ${url} | Time: ${responseTime}ms`);
      }),
    );
  }

  private sanitizeData(data: any): any {
    if (!data) {
      return data;
    }

    const sanitized = { ...data };

    if (sanitized.passenger) {
      sanitized.passenger = this.sanitizePassengerData(sanitized.passenger);
    }

    return sanitized;
  }

  private sanitizePassengerData(passenger: any): any {
    const sanitizedPassenger = { ...passenger };

    if (sanitizedPassenger.email) {
      sanitizedPassenger.email = this.maskEmail(sanitizedPassenger.email);
    }

    if (sanitizedPassenger.documentNumber) {
      sanitizedPassenger.documentNumber = this.maskDocument(sanitizedPassenger.documentNumber);
    }

    return sanitizedPassenger;
  }

  private maskEmail(email: string): string {
    const [username, domain] = email.split('@');
    const firstChar = username.charAt(0);
    const lastChar = username.charAt(username.length - 1);
    return `${firstChar}${MASK_PLACEHOLDER}${lastChar}@${domain}`;
  }

  private maskDocument(doc: string): string {
    if (doc.length <= MINIMUM_DOC_LENGTH) {
      return MASK_PLACEHOLDER;
    }
    return MASK_PLACEHOLDER + doc.slice(-LAST_CHARS_TO_SHOW);
  }
}

