import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class SearchFlightsDto {
  @ApiProperty({ example: 'SDU', description: 'Código IATA do aeroporto de origem' })
  @IsString()
  origin: string;

  @ApiProperty({ example: 'CGH', description: 'Código IATA do aeroporto de destino' })
  @IsString()
  destination: string;

  @ApiProperty({ example: '2025-07-18', description: 'Data de ida (ISO-8601)' })
  @IsDateString()
  departureDate: string;

  @ApiProperty({
    example: null,
    description: 'Data de volta (ISO-8601) - Opcional para round-trip',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @ApiProperty({ example: 1, description: 'Número de passageiros' })
  @IsInt()
  @Min(1)
  passengers: number;

  @ApiProperty({
    example: 'OW',
    description: 'Tipo de viagem: OW (One-Way) ou RT (Round-Trip)',
    enum: ['OW', 'RT'],
    required: false,
  })
  @IsOptional()
  @IsIn(['OW', 'RT'])
  tripType?: string;
}

