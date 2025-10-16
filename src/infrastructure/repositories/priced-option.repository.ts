import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PricedOption } from '@domain/entities';
import { IPricedOptionRepository } from '@domain/repositories';

@Injectable()
export class PricedOptionRepository implements IPricedOptionRepository {
  constructor(
    @InjectRepository(PricedOption)
    private readonly repository: Repository<PricedOption>,
  ) {}

  async create(pricedOption: Partial<PricedOption>): Promise<PricedOption> {
    const newPricedOption = this.repository.create(pricedOption);
    return this.repository.save(newPricedOption);
  }

  async findById(id: string): Promise<PricedOption | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findValidById(id: string): Promise<PricedOption | null> {
    return this.repository.findOne({
      where: {
        id,
        expired: false,
      },
    });
  }

  async markAsExpired(id: string): Promise<void> {
    await this.repository.update(id, { expired: true });
  }
}

