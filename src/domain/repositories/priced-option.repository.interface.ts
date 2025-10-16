
import { PricedOption } from '@domain/entities';

export interface IPricedOptionRepository {
  create(pricedOption: Partial<PricedOption>): Promise<PricedOption>;
  findById(id: string): Promise<PricedOption | null>;
  findValidById(id: string): Promise<PricedOption | null>;
  markAsExpired(id: string): Promise<void>;
}

export const PRICED_OPTION_REPOSITORY = 'IPricedOptionRepository';
