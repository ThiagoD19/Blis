import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_EXPIRATION_MINUTES = 15;

/**
 * Service responsável por calcular tempo de expiração de preços
 * Centraliza lógica de tempo de expiração
 */
@Injectable()
export class PriceExpirationService {
  constructor(private readonly configService: ConfigService) {}

  calculateExpirationDate(): Date {
    const expirationMinutes = this.configService.get<number>(
      'PRICE_EXPIRATION_MINUTES',
      DEFAULT_EXPIRATION_MINUTES,
    );

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes);

    return expiresAt;
  }

  isExpired(expiresAt: Date, expired: boolean): boolean {
    return expired || expiresAt < new Date();
  }
}
