import { Injectable } from '@nestjs/common';
import { NormalizedFlight } from '@domain/value-objects/normalized-flight.vo';
import { FixtureLoaderHelper } from '../helpers/fixture-loader.helper';
import { ProviderAAdapter } from './provider-a.adapter';
import { ProviderBAdapter } from './provider-b.adapter';

const FLIGHT_DIRECTION = 'OUTBOUND';

interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
}

@Injectable()
export class ProviderService {
  constructor(
    private readonly providerAAdapter: ProviderAAdapter,
    private readonly providerBAdapter: ProviderBAdapter,
  ) {}

  async searchFlights(searchParams: SearchParams): Promise<NormalizedFlight[]> {
    const providerAFlights = this.searchFromProviderA();
    const providerBFlights = this.searchFromProviderB();
    return [...providerAFlights, ...providerBFlights];
  }

  private searchFromProviderA(): NormalizedFlight[] {
    const providerAData = FixtureLoaderHelper.loadFixture('ProviderA');
    return this.providerAAdapter.normalize(providerAData, FLIGHT_DIRECTION);
  }

  private searchFromProviderB(): NormalizedFlight[] {
    const providerBData = FixtureLoaderHelper.loadFixture('ProviderB');
    return this.providerBAdapter.normalize(providerBData, FLIGHT_DIRECTION);
  }
}