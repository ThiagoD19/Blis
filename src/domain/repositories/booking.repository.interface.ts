import { Booking } from '@domain/entities';

export interface IBookingRepository {
  create(booking: Partial<Booking>): Promise<Booking>;
  findByIdempotencyKey(key: string): Promise<Booking | null>;
  findById(id: string): Promise<Booking | null>;
}

export const BOOKING_REPOSITORY = 'IBookingRepository';
