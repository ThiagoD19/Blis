import {Inject, Injectable} from '@nestjs/common';
import {SearchFlightsDto} from '@application/dtos';
import {FlightEntityMapper} from '../mappers';
import {SearchSession} from '@domain/entities';
import {ProviderService} from '@infrastructure/providers/provider.service';
import {ISearchSessionRepository, SEARCH_SESSION_REPOSITORY,} from '@domain/repositories';

const DEFAULT_TRIP_TYPE = 'OW';

/**
 * Use Case: Buscar Voos
 * Responsável por orquestrar a busca de voos em múltiplos providers
 * e normalizar os resultados
 */
@Injectable()
export class SearchFlightsUseCase {
  constructor(
    @Inject(SEARCH_SESSION_REPOSITORY)
    private readonly searchSessionRepository: ISearchSessionRepository,
    private readonly providerService: ProviderService,
    private readonly flightEntityMapper: FlightEntityMapper,
  ) {}

  async execute(dto: SearchFlightsDto): Promise<SearchSession> {
    const session = await this.createSearchSession(dto);
    const normalizedFlights = await this.providerService.searchFlights(this.buildSearchParams(dto));
    session.flightOptions = this.flightEntityMapper.toFlightOptions(normalizedFlights, session.id);
    await this.searchSessionRepository.save(session);

    return session;
  }

  private async createSearchSession(dto: SearchFlightsDto): Promise<SearchSession> {
    return this.searchSessionRepository.create({
      origin: dto.origin,
      destination: dto.destination,
      departureDate: new Date(dto.departureDate),
      returnDate: dto.returnDate ? new Date(dto.returnDate) : null,
      passengers: dto.passengers,
      tripType: dto.tripType || DEFAULT_TRIP_TYPE,
    });
  }

  private buildSearchParams(dto: SearchFlightsDto) {
    return {
      origin: dto.origin,
      destination: dto.destination,
      departureDate: dto.departureDate,
      returnDate: dto.returnDate,
    };
  }
}
