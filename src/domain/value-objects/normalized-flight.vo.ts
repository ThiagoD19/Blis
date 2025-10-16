
/**
 * Value Object para representar um voo normalizado
 */
export class NormalizedFlight {
  id: string;
  direction: 'OUTBOUND' | 'INBOUND';
  segments: NormalizedSegment[];
  totalPrice: number;
  currency: string;
  providerId: string;
  providerName: string;
}

export class NormalizedSegment {
  carrier: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  fareFamilies: NormalizedFareFamily[];
}

export class NormalizedFareFamily {
  name: string;
  class?: string;
  price: number;
  currency: string;
  baggageIncluded: boolean;
  baggageQuantity?: number;
  baggageWeight?: number;
}
