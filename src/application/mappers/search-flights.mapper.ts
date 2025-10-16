import { Injectable } from '@nestjs/common';
import { SearchSession } from '@domain/entities';
import { FlightOption } from '@domain/entities';
import { SearchFlightsResponseDto } from '@application/dtos';

@Injectable()
export class SearchFlightsMapper {
  toResponseDto(session: SearchSession): SearchFlightsResponseDto {
    return {
      searchSessionId: session.id,
      flightOptions: session.flightOptions.map((option) => this.mapFlightOption(option)),
    };
  }

  private mapFlightOption(option: FlightOption) {
    return {
      id: option.id,
      direction: option.direction,
      totalPrice: Number(option.totalPrice),
      currency: option.currency,
      segments: option.segments.map((segment) => ({
        carrier: segment.carrier,
        flightNumber: segment.flightNumber,
        origin: segment.origin,
        destination: segment.destination,
        departureTime: segment.departureTime.toISOString(),
        arrivalTime: segment.arrivalTime.toISOString(),
        durationMinutes: segment.durationMinutes,
        fareFamilies: segment.fareFamilies.map((fare) => ({
          id: fare.id,
          name: fare.name,
          class: fare.class,
          price: Number(fare.price),
          currency: fare.currency,
          baggage: {
            included: fare.baggageIncluded,
            quantity: fare.baggageQuantity,
            weight: fare.baggageWeight,
          },
        })),
      })),
    };
  }
}
