import { FlightOption } from '@domain/entities';

export interface IFlightOptionRepository {
  findById(id: string): Promise<FlightOption | null>;
}

export const FLIGHT_OPTION_REPOSITORY = 'IFlightOptionRepository';
