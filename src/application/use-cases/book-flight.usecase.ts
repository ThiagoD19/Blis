import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import { BookFlightDto } from '@application/dtos';
import { PriceExpirationService } from '../services';
import { Booking } from '@domain/entities';
import { BOOKING_REPOSITORY, IBookingRepository } from '@domain/repositories';
import { IPricedOptionRepository, PRICED_OPTION_REPOSITORY } from '@domain/repositories';

const BOOKING_STATUS = 'CONFIRMED';

/**
 * Use Case: Reservar Voo
 * Responsável por criar uma reserva a partir de uma opção tarifada
 *
 * Validações:
 * - Verifica se o pricedOption existe e não expirou
 * - Implementa idempotência através da Idempotency-Key
 * - Previne múltiplas reservas para a mesma key
 */
@Injectable()
export class BookFlightUseCase {
  constructor(
    @Inject(PRICED_OPTION_REPOSITORY)
    private readonly pricedOptionRepository: IPricedOptionRepository,
    @Inject(BOOKING_REPOSITORY)
    private readonly bookingRepository: IBookingRepository,
    private readonly priceExpirationService: PriceExpirationService,
  ) {}

  async execute(dto: BookFlightDto, idempotencyKey: string): Promise<Booking> {
    const existingBooking = await this.bookingRepository.findByIdempotencyKey(idempotencyKey);
    if (existingBooking) {
      return existingBooking;
    }

    const pricedOption = await this.pricedOptionRepository.findById(dto.pricedOptionId);
    if (!pricedOption) {
      throw new BadRequestException('Priced option not found');
    }

    if (this.priceExpirationService.isExpired(pricedOption.expiresAt, pricedOption.expired)) {
      throw new BadRequestException('Priced option has expired. Please search and price again.');
    }

    const booking = await this.bookingRepository.create({
      idempotencyKey,
      pricedOptionId: dto.pricedOptionId,
      totalPrice: pricedOption.totalPrice,
      currency: pricedOption.currency,
      status: BOOKING_STATUS,
    });

    await this.pricedOptionRepository.markAsExpired(dto.pricedOptionId);
    return booking;
  }
}
