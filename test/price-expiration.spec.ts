import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PriceFlightUseCase } from '../src/application/use-cases';
import { BookFlightUseCase } from '../src/application/use-cases';
import { PRICED_OPTION_REPOSITORY, SEARCH_SESSION_REPOSITORY, BOOKING_REPOSITORY } from '../src/domain/repositories';
import { PricedOption } from '../src/domain/entities';

/**
 * Teste de Expiração de Preços
 * 
 * Cenário testado:
 * 1. Uma opção de voo é tarifada com TTL de 1 segundo
 * 2. Aguarda-se a expiração
 * 3. Tentativa de reserva deve falhar com erro apropriado
 */
describe('Price Expiration Test', () => {
  let priceFlightUseCase: PriceFlightUseCase;
  let bookFlightUseCase: BookFlightUseCase;
  let module: TestingModule;

  const mockPricedOptionRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findValidById: jest.fn(),
    markAsExpired: jest.fn(),
  };

  const mockSearchSessionRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    save: jest.fn(),
  };

  const mockBookingRepository = {
    create: jest.fn(),
    findByIdempotencyKey: jest.fn(),
    findById: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: any) => {
      if (key === 'PRICE_EXPIRATION_MINUTES') return 0.0167;
      return defaultValue;
    }),
  };

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        PriceFlightUseCase,
        BookFlightUseCase,
        {
          provide: PRICED_OPTION_REPOSITORY,
          useValue: mockPricedOptionRepository,
        },
        {
          provide: SEARCH_SESSION_REPOSITORY,
          useValue: mockSearchSessionRepository,
        },
        {
          provide: BOOKING_REPOSITORY,
          useValue: mockBookingRepository,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    priceFlightUseCase = module.get<PriceFlightUseCase>(PriceFlightUseCase);
    bookFlightUseCase = module.get<BookFlightUseCase>(BookFlightUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve rejeitar reserva de opção expirada', async () => {
    const pricedOption: PricedOption = {
      id: 'priced-123',
      flightOptionId: 'flight-123',
      fareFamilyId: 'fare-123',
      totalPrice: 200.0,
      currency: 'BRL',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 1000),
      expired: false,
    };

    mockPricedOptionRepository.findById.mockResolvedValue(pricedOption);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    await expect(
      bookFlightUseCase.execute(
        {
          pricedOptionId: 'priced-123',
          passenger: {
            firstName: 'João',
            lastName: 'Silva',
            email: 'joao@test.com',
            documentNumber: '12345678900',
          },
        },
        'idempotency-key-123',
      ),
    ).rejects.toThrow('Priced option has expired');
  });

  it('deve aceitar reserva de opção ainda válida', async () => {
    const pricedOption: PricedOption = {
      id: 'priced-456',
      flightOptionId: 'flight-456',
      fareFamilyId: 'fare-456',
      totalPrice: 300.0,
      currency: 'BRL',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60000),
      expired: false,
    };

    const booking = {
      id: 'booking-789',
      idempotencyKey: 'idempotency-key-456',
      pricedOptionId: 'priced-456',
      totalPrice: 300.0,
      currency: 'BRL',
      status: 'CONFIRMED',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPricedOptionRepository.findById.mockResolvedValue(pricedOption);
    mockBookingRepository.findByIdempotencyKey.mockResolvedValue(null);
    mockBookingRepository.create.mockResolvedValue(booking);

    const result = await bookFlightUseCase.execute(
      {
        pricedOptionId: 'priced-456',
        passenger: {
          firstName: 'Maria',
          lastName: 'Santos',
          email: 'maria@test.com',
          documentNumber: '98765432100',
        },
      },
      'idempotency-key-456',
    );

    expect(result).toBeDefined();
    expect(result.id).toBe('booking-789');
    expect(result.status).toBe('CONFIRMED');
    expect(mockPricedOptionRepository.markAsExpired).toHaveBeenCalledWith('priced-456');
  });
});