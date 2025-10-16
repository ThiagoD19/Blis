import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { BookFlightMapper,FlightEntityMapper, PriceFlightMapper, SearchFlightsMapper } from '@application/mappers';
import { FareFamilyFinderService, FlightDetailsBuilderService, PriceExpirationService } from '@application/services';
import { BookFlightUseCase, PriceFlightUseCase, SearchFlightsUseCase } from '@application/use-cases';
import { BOOKING_REPOSITORY, FLIGHT_OPTION_REPOSITORY, PRICED_OPTION_REPOSITORY, SEARCH_SESSION_REPOSITORY } from '@domain/repositories';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { ProviderAAdapter } from '@infrastructure/providers/provider-a.adapter';
import { ProviderBAdapter } from '@infrastructure/providers/provider-b.adapter';
import { ProviderService } from '@infrastructure/providers/provider.service';
import { BookingRepository } from '@infrastructure/repositories/booking.repository';
import { FlightOptionRepository } from '@infrastructure/repositories/flight-option.repository';
import { PricedOptionRepository } from '@infrastructure/repositories/priced-option.repository';
import { SearchSessionRepository } from '@infrastructure/repositories/search-session.repository';
import { AuthController } from '@presentation/controllers/auth.controller';
import { FlightsController } from '@presentation/controllers/flights.controller';
import { HttpExceptionFilter } from '@shared/exceptions/http-exception.filter';

const RATE_LIMIT_CONFIG = {
  ttl: 60000,
  limit: 100,
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    ThrottlerModule.forRoot([RATE_LIMIT_CONFIG]),
  ],
  controllers: [FlightsController, AuthController],
  providers: [
    SearchFlightsUseCase,
    PriceFlightUseCase,
    BookFlightUseCase,
    SearchFlightsMapper,
    PriceFlightMapper,
    BookFlightMapper,
    FlightEntityMapper,
    FareFamilyFinderService,
    PriceExpirationService,
    FlightDetailsBuilderService,
    {
      provide: SEARCH_SESSION_REPOSITORY,
      useClass: SearchSessionRepository,
    },
    {
      provide: FLIGHT_OPTION_REPOSITORY,
      useClass: FlightOptionRepository,
    },
    {
      provide: PRICED_OPTION_REPOSITORY,
      useClass: PricedOptionRepository,
    },
    {
      provide: BOOKING_REPOSITORY,
      useClass: BookingRepository,
    },
    ProviderService,
    ProviderAAdapter,
    ProviderBAdapter,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}

