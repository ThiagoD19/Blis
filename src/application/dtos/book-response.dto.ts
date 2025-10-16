import { ApiProperty } from '@nestjs/swagger';

export class BookFlightResponseDto {
  @ApiProperty()
  bookingId: string;

  @ApiProperty({ example: 'CONFIRMED' })
  status: string;

  @ApiProperty({ example: 194.79 })
  totalPrice: number;

  @ApiProperty({ example: 'BRL' })
  currency: string;

  @ApiProperty({ example: '2025-07-18T09:30:00Z' })
  createdAt: string;
}
