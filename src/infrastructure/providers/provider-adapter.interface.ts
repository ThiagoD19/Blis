
import { NormalizedFlight } from '../../domain/value-objects/normalized-flight.vo';

/**
 * Interface para adaptadores de providers
 * Garante que todos os providers sigam o mesmo contrato
 */
export interface IProviderAdapter {
  normalize(data: any, direction: 'OUTBOUND' | 'INBOUND'): NormalizedFlight[];
}
