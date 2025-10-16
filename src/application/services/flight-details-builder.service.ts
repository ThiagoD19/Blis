import { Injectable } from '@nestjs/common';
import { FlightOption } from '@domain/entities';
import { FareFamily } from '@domain/entities';

interface FlightDetails {
  flightOption: {
    id: string;
    direction: string;
    providerId: string;
    providerName: string;
  };
  segments: Array<{
    carrier: string;
    flightNumber: string;
    origin: string;
    destination: string;
    departureTime: Date;
    arrivalTime: Date;
    durationMinutes: number;
  }>;
  fareFamily: {
    id: string;
    name: string;
    class: string | null;
    baggage: {
      included: boolean;
      quantity: number | undefined;
      weight: number | undefined;
    };
  };
}

/**
 * Service responsável por construir detalhes de voo
 * Isola lógica de construção de objetos complexos
 */
@Injectable()
export class FlightDetailsBuilderService {
  buildFlightDetails(flightOption: FlightOption, fareFamily: FareFamily): FlightDetails {
    return {
      flightOption: {
        id: flightOption.id,
        direction: flightOption.direction,
        providerId: flightOption.providerId,
        providerName: flightOption.providerName,
      },
      segments: flightOption.segments.map((segment) => ({
        carrier: segment.carrier,
        flightNumber: segment.flightNumber,
        origin: segment.origin,
        destination: segment.destination,
        departureTime: segment.departureTime,
        arrivalTime: segment.arrivalTime,
        durationMinutes: segment.durationMinutes,
      })),
      fareFamily: {
        id: fareFamily.id,
        name: fareFamily.name,
        class: fareFamily.class,
        baggage: {
          included: fareFamily.baggageIncluded,
          quantity: fareFamily.baggageQuantity,
          weight: fareFamily.baggageWeight,
        },
      },
    };
  }
}
