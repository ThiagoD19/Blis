import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class PriceFlightDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID da opção de voo escolhida no search',
  })
  @IsUUID()
  flightOptionId: string;

  @ApiProperty({
    example: '660e8400-e29b-41d4-a716-446655440001',
    description: 'ID da família tarifária escolhida',
  })
  @IsUUID()
  fareFamilyId: string;
}

