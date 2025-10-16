import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SearchSession } from '@domain/entities';
import { ISearchSessionRepository } from '@domain/repositories';

const SEARCH_SESSION_RELATIONS = [
  'flightOptions',
  'flightOptions.segments',
  'flightOptions.segments.fareFamilies',
];

@Injectable()
export class SearchSessionRepository implements ISearchSessionRepository {
  constructor(
    @InjectRepository(SearchSession)
    private readonly repository: Repository<SearchSession>,
  ) {}

  async create(session: Partial<SearchSession>): Promise<SearchSession> {
    const newSession = this.repository.create(session);
    return this.repository.save(newSession);
  }

  async findById(id: string): Promise<SearchSession | null> {
    return this.repository.findOne({
      where: { id },
      relations: SEARCH_SESSION_RELATIONS,
    });
  }

  async save(session: SearchSession): Promise<SearchSession> {
    return this.repository.save(session);
  }
}

