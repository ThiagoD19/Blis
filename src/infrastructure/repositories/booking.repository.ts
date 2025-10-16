import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from '@domain/entities';
import { IBookingRepository } from '@domain/repositories';

@Injectable()
export class BookingRepository implements IBookingRepository {
  constructor(
    @InjectRepository(Booking)
    private readonly repository: Repository<Booking>,
  ) {}

  async create(booking: Partial<Booking>): Promise<Booking> {
    const newBooking = this.repository.create(booking);
    return this.repository.save(newBooking);
  }

  async findByIdempotencyKey(key: string): Promise<Booking | null> {
    return this.repository.findOne({ where: { idempotencyKey: key } });
  }

  async findById(id: string): Promise<Booking | null> {
    return this.repository.findOne({ where: { id } });
  }
}

