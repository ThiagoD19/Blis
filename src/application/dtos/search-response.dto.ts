import { ApiProperty } from '@nestjs/swagger';

export class BaggageDto {
  @ApiProperty({ example: true })
  included: boolean;

  @ApiProperty({ example: 1, required: false })
  quantity?: number;

  @ApiProperty({ example: 23, required: false })
  weight?: number;
}

export class FareFamilyResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'Light' })
  name: string;

  @ApiProperty({ example: 'Y', required: false })
  class?: string;

  @ApiProperty({ example: 194.79 })
  price: number;

  @ApiProperty({ example: 'BRL' })
  currency: string;

  @ApiProperty({ type: BaggageDto })
  baggage: BaggageDto;
}

export class SegmentResponseDto {
  @ApiProperty({ example: 'LA' })
  carrier: string;

  @ApiProperty({ example: '3460' })
  flightNumber: string;

  @ApiProperty({ example: 'SDU' })
  origin: string;

  @ApiProperty({ example: 'CGH' })
  destination: string;

  @ApiProperty({ example: '2025-07-18T07:45:00-03:00' })
  departureTime: string;

  @ApiProperty({ example: '2025-07-18T08:50:00-03:00' })
  arrivalTime: string;

  @ApiProperty({ example: 65 })
  durationMinutes: number;

  @ApiProperty({ type: [FareFamilyResponseDto] })
  fareFamilies: FareFamilyResponseDto[];
}

export class FlightOptionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'OUTBOUND' })
  direction: string;

  @ApiProperty({ type: [SegmentResponseDto] })
  segments: SegmentResponseDto[];

  @ApiProperty({ example: 194.79 })
  totalPrice: number;

  @ApiProperty({ example: 'BRL' })
  currency: string;
}

export class SearchFlightsResponseDto {
  @ApiProperty()
  searchSessionId: string;

  @ApiProperty({ type: [FlightOptionResponseDto] })
  flightOptions: FlightOptionResponseDto[];
}
