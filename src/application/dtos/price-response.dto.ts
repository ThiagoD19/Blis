import { ApiProperty } from '@nestjs/swagger';

export class PriceFlightResponseDto {
  @ApiProperty()
  pricedId: string;

  @ApiProperty({ example: '2025-07-18T10:15:00Z' })
  expiresAt: string;

  @ApiProperty({ example: 194.79 })
  totalPrice: number;

  @ApiProperty({ example: 'BRL' })
  currency: string;
}
