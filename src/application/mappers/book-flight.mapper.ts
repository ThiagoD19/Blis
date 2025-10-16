import { Injectable } from '@nestjs/common';
import { Booking } from '@domain/entities';
import { BookFlightResponseDto } from '@application/dtos';

@Injectable()
export class BookFlightMapper {
  toResponseDto(booking: Booking): BookFlightResponseDto {
    return {
      bookingId: booking.id,
      status: booking.status,
      totalPrice: Number(booking.totalPrice),
      currency: booking.currency,
      createdAt: booking.createdAt.toISOString(),
    };
  }
}
