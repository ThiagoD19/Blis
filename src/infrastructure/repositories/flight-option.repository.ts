import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FlightOption } from '@domain/entities';
import { IFlightOptionRepository } from '@domain/repositories';

const FLIGHT_OPTION_RELATIONS = ['segments', 'segments.fareFamilies'];

@Injectable()
export class FlightOptionRepository implements IFlightOptionRepository {
  constructor(
    @InjectRepository(FlightOption)
    private readonly repository: Repository<FlightOption>,
  ) {}

  async findById(id: string): Promise<FlightOption | null> {
    return this.repository.findOne({
      where: { id },
      relations: FLIGHT_OPTION_RELATIONS,
    });
  }
}

