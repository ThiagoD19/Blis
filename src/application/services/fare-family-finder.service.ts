import { Injectable, BadRequestException } from '@nestjs/common';
import { FlightOption } from '@domain/entities';
import { FareFamily } from '@domain/entities';

@Injectable()
export class FareFamilyFinderService {
  findById(flightOption: FlightOption, fareFamilyId: string): FareFamily {
    for (const segment of flightOption.segments) {
      const fareFamily = segment.fareFamilies.find((ff) => ff.id === fareFamilyId);
      if (fareFamily) {
        return fareFamily;
      }
    }

    throw new BadRequestException('Invalid fare family selected');
  }
}
