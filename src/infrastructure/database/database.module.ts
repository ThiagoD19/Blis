import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import {
  SearchSession,
  FlightOption,
  Segment,
  FareFamily,
  PricedOption,
  Booking,
} from '@domain/entities';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [
          SearchSession,
          FlightOption,
          Segment,
          FareFamily,
          PricedOption,
          Booking,
        ],
        synchronize: configService.get<boolean>('DB_SYNCHRONIZE'),
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),
    TypeOrmModule.forFeature([
      SearchSession,
      FlightOption,
      Segment,
      FareFamily,
      PricedOption,
      Booking,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
