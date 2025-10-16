import { Injectable } from '@nestjs/common';
import { PricedOption } from '@domain/entities';
import { PriceFlightResponseDto } from '@application/dtos';

@Injectable()
export class PriceFlightMapper {
  toResponseDto(pricedOption: PricedOption): PriceFlightResponseDto {
    return {
      pricedId: pricedOption.id,
      expiresAt: pricedOption.expiresAt.toISOString(),
      totalPrice: Number(pricedOption.totalPrice),
      currency: pricedOption.currency
    };
  }
}
