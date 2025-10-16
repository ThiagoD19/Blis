import { Injectable } from '@nestjs/common';
import { NormalizedFlight } from '@domain/value-objects/normalized-flight.vo';
import { FlightOption } from '@domain/entities';
import { Segment } from '@domain/entities';
import { FareFamily } from '@domain/entities';

@Injectable()
export class FlightEntityMapper {
  toFlightOptions(normalizedFlights: NormalizedFlight[], searchSessionId: string): FlightOption[] {
    return normalizedFlights.map((flight) => this.toFlightOption(flight, searchSessionId));
  }

  private toFlightOption(flight: NormalizedFlight, searchSessionId: string): FlightOption {
    const option = new FlightOption();
    option.searchSessionId = searchSessionId;
    option.direction = flight.direction;
    option.totalPrice = flight.totalPrice;
    option.currency = flight.currency;
    option.providerId = flight.providerId;
    option.providerName = flight.providerName;
    option.segments = this.toSegments(flight.segments);

    return option;
  }

  private toSegments(normalizedSegments: any[]): Segment[] {
    return normalizedSegments.map((seg) => {
      const segment = new Segment();
      segment.carrier = seg.carrier;
      segment.flightNumber = seg.flightNumber;
      segment.origin = seg.origin;
      segment.destination = seg.destination;
      segment.departureTime = new Date(seg.departureTime);
      segment.arrivalTime = new Date(seg.arrivalTime);
      segment.durationMinutes = seg.durationMinutes;
      segment.fareFamilies = this.toFareFamilies(seg.fareFamilies);

      return segment;
    });
  }

  private toFareFamilies(normalizedFares: any[]): FareFamily[] {
    return normalizedFares.map((fare) => {
      const fareFamily = new FareFamily();
      fareFamily.name = fare.name;
      fareFamily.class = fare.class;
      fareFamily.price = fare.price;
      fareFamily.currency = fare.currency;
      fareFamily.baggageIncluded = fare.baggageIncluded;
      fareFamily.baggageQuantity = fare.baggageQuantity;
      fareFamily.baggageWeight = fare.baggageWeight;

      return fareFamily;
    });
  }
}
