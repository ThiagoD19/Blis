import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { BookFlightDto, PriceFlightDto, SearchFlightsDto } from '@application/dtos';
import { BookFlightResponseDto } from '@application/dtos';
import { PriceFlightResponseDto } from '@application/dtos';
import { SearchFlightsResponseDto } from '@application/dtos';
import { BookFlightMapper, PriceFlightMapper, SearchFlightsMapper } from '@application/mappers';
import { BookFlightUseCase, PriceFlightUseCase, SearchFlightsUseCase,} from '@application/use-cases';
import { IdempotencyKey } from '@infrastructure/decorators/idempotency-key.decorator';
import { JwtAuthGuard } from '@infrastructure/guards/jwt-auth.guard';
import { LoggingInterceptor } from '@infrastructure/interceptors/logging.interceptor';

const RATE_LIMITS = {
  SEARCH: { limit: 10, ttl: 60000 },
  PRICE: { limit: 20, ttl: 60000 },
  BOOK: { limit: 5, ttl: 60000 },
};

/**
 * Controles de Segurança Implementados:
 * 1. Autenticação JWT (JwtAuthGuard)
 * 2. Idempotência (Idempotency-Key header no book)
 * 3. Rate Limiting (Throttle decorator)
 * 4. Validação de ‘Input’ (DTOs com class-validator)
 * 5. Logging com PII ofuscada (LoggingInterceptor)
 */
@ApiTags('Flights')
@ApiBearerAuth()
@Controller('flights')
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
export class FlightsController {
  constructor(
    private readonly searchFlightsUseCase: SearchFlightsUseCase,
    private readonly priceFlightUseCase: PriceFlightUseCase,
    private readonly bookFlightUseCase: BookFlightUseCase,
    private readonly searchFlightsMapper: SearchFlightsMapper,
    private readonly priceFlightMapper: PriceFlightMapper,
    private readonly bookFlightMapper: BookFlightMapper,
  ) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: RATE_LIMITS.SEARCH })
  @ApiOperation({
    summary: 'Buscar voos disponíveis',
    description: 'Busca voos em múltiplos providers e retorna resultados normalizados',
  })
  @ApiResponse({
    status: 200,
    description: 'Voos encontrados com sucesso',
    type: SearchFlightsResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 429, description: 'Rate limit excedido' })
  async search(@Body() dto: SearchFlightsDto): Promise<SearchFlightsResponseDto> {
    const session = await this.searchFlightsUseCase.execute(dto);
    return this.searchFlightsMapper.toResponseDto(session);
  }

  @Post('price')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: RATE_LIMITS.PRICE })
  @ApiOperation({
    summary: 'Tarifar voo selecionado',
    description: 'Congela o preço de uma opção de voo com tempo de expiração',
  })
  @ApiResponse({
    status: 200,
    description: 'Voo tarifado com sucesso',
    type: PriceFlightResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Opção de voo ou família tarifária inválida' })
  @ApiResponse({ status: 404, description: 'Opção de voo não encontrada' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 429, description: 'Rate limit excedido' })
  async price(@Body() dto: PriceFlightDto): Promise<PriceFlightResponseDto> {
    const pricedOption = await this.priceFlightUseCase.execute(dto);
    return this.priceFlightMapper.toResponseDto(pricedOption);
  }

  @Post('book')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: RATE_LIMITS.BOOK })
  @ApiOperation({
    summary: 'Reservar voo',
    description: 'Cria uma reserva a partir de uma opção tarifada válida',
  })
  @ApiHeader({
    name: 'Idempotency-Key',
    description: 'Chave única para garantir idempotência da operação',
    required: true,
  })
  @ApiResponse({
    status: 201,
    description: 'Reserva criada com sucesso',
    type: BookFlightResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Opção tarifada expirada ou inválida' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 429, description: 'Rate limit excedido' })
  async book(
    @Body() dto: BookFlightDto,
    @IdempotencyKey() idempotencyKey: string,
  ): Promise<BookFlightResponseDto> {
    const booking = await this.bookFlightUseCase.execute(dto, idempotencyKey);
    return this.bookFlightMapper.toResponseDto(booking);
  }
}
