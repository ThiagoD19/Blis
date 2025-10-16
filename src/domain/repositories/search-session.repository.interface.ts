
import { SearchSession } from '@domain/entities';

export interface ISearchSessionRepository {
  create(session: Partial<SearchSession>): Promise<SearchSession>;
  findById(id: string): Promise<SearchSession | null>;
  save(session: SearchSession): Promise<SearchSession>;
}

export const SEARCH_SESSION_REPOSITORY = 'ISearchSessionRepository';
