import {Inject, Injectable, NotFoundException} from '@nestjs/common';
import {PriceFlightDto} from '@application/dtos';
import {PricedOption} from '@domain/entities';
import {FareFamilyFinderService, PriceExpirationService} from '../services';
import {
    FLIGHT_OPTION_REPOSITORY,
    IFlightOptionRepository,
    IPricedOptionRepository,
    PRICED_OPTION_REPOSITORY
} from '@domain/repositories';

/**
 * Use Case: Tarifar Voo
 * Responsável por tarifar uma opção de voo escolhida e criar um preço com expiração
 *
 * Validações:
 * - Verifica se o flightOption existe e pertence a uma sessão válida
 * - Verifica se a família tarifária existe
 * - Cria um preço congelado com TTL configurável
 */
@Injectable()
export class PriceFlightUseCase {
  constructor(
    @Inject(FLIGHT_OPTION_REPOSITORY)
    private readonly flightOptionRepository: IFlightOptionRepository,
    @Inject(PRICED_OPTION_REPOSITORY)
    private readonly pricedOptionRepository: IPricedOptionRepository,
    private readonly fareFamilyFinderService: FareFamilyFinderService,
    private readonly priceExpirationService: PriceExpirationService,
  ) {}

  async execute(dto: PriceFlightDto): Promise<PricedOption> {
    const flightOption = await this.flightOptionRepository.findById(dto.flightOptionId);

    if (!flightOption) {
      throw new NotFoundException('Flight option not found');
    }

    const fareFamily = this.fareFamilyFinderService.findById(flightOption, dto.fareFamilyId);
    const expiresAt = this.priceExpirationService.calculateExpirationDate();

    return await this.pricedOptionRepository.create({
        flightOptionId: dto.flightOptionId,
        fareFamilyId: dto.fareFamilyId,
        totalPrice: fareFamily.price,
        currency: fareFamily.currency,
        expiresAt,
        expired: false,
    });
  }
}