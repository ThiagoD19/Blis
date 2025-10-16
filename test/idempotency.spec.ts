import { Test, TestingModule } from '@nestjs/testing';
import { BookFlightUseCase } from '../src/application/use-cases';
import { PRICED_OPTION_REPOSITORY, BOOKING_REPOSITORY } from '../src/domain/repositories';
import { Booking } from '../src/domain/entities';
import { PricedOption } from '../src/domain/entities';

/**
 * Teste de Idempotência
 * 
 * Cenário testado:
 * 1. Uma reserva é criada com uma Idempotency-Key
 * 2. Uma segunda requisição com a mesma key deve retornar a mesma reserva
 * 3. Garante que não há duplicação de reservas
 */
describe('Idempotency Test', () => {
  let bookFlightUseCase: BookFlightUseCase;
  let module: TestingModule;

  const mockPricedOptionRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findValidById: jest.fn(),
    markAsExpired: jest.fn(),
  };

  const mockBookingRepository = {
    create: jest.fn(),
    findByIdempotencyKey: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        BookFlightUseCase,
        {
          provide: PRICED_OPTION_REPOSITORY,
          useValue: mockPricedOptionRepository,
        },
        {
          provide: BOOKING_REPOSITORY,
          useValue: mockBookingRepository,
        },
      ],
    }).compile();

    bookFlightUseCase = module.get<BookFlightUseCase>(BookFlightUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar a mesma reserva para idempotency-key duplicada', async () => {
    const idempotencyKey = 'unique-key-12345';
    const existingBooking: Booking = {
      id: 'booking-existing-123',
      idempotencyKey,
      pricedOptionId: 'priced-123',
      totalPrice: 250.0,
      currency: 'BRL',
      status: 'CONFIRMED',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockBookingRepository.findByIdempotencyKey.mockResolvedValue(existingBooking);
    const result = await bookFlightUseCase.execute(
      {
        pricedOptionId: 'priced-123',
        passenger: {
          firstName: 'Pedro',
          lastName: 'Costa',
          email: 'pedro@test.com',
          documentNumber: '11122233344',
        },
      },
      idempotencyKey,
    );

    expect(result).toBe(existingBooking);
    expect(result.id).toBe('booking-existing-123');
    expect(mockBookingRepository.create).not.toHaveBeenCalled();
  });

  it('deve criar nova reserva para idempotency-key única', async () => {
    const idempotencyKey = 'unique-key-67890';
    const pricedOption: PricedOption = {
      id: 'priced-789',
      flightOptionId: 'flight-789',
      fareFamilyId: 'fare-789',
      totalPrice: 400.0,
      currency: 'BRL',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 600000),
      expired: false,
    };

    const newBooking: Booking = {
      id: 'booking-new-456',
      idempotencyKey,
      pricedOptionId: 'priced-789',
      totalPrice: 400.0,
      currency: 'BRL',
      status: 'CONFIRMED',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockBookingRepository.findByIdempotencyKey.mockResolvedValue(null);
    mockPricedOptionRepository.findById.mockResolvedValue(pricedOption);
    mockBookingRepository.create.mockResolvedValue(newBooking);

    const result = await bookFlightUseCase.execute(
      {
        pricedOptionId: 'priced-789',
        passenger: {
          firstName: 'Ana',
          lastName: 'Oliveira',
          email: 'ana@test.com',
          documentNumber: '55566677788',
        },
      },
      idempotencyKey,
    );

    expect(result).toBeDefined();
    expect(result.id).toBe('booking-new-456');
    expect(mockBookingRepository.create).toHaveBeenCalledTimes(1);
    expect(mockPricedOptionRepository.markAsExpired).toHaveBeenCalledWith('priced-789');
  });
});