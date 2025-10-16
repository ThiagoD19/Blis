import { Segment } from './segment.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

/**
 * FareFamily Entity
 * Representa uma família tarifária/classe disponível
 */
@Entity('fare_families')
export class FareFamily {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  segmentId: string;

  @ManyToOne(() => Segment, (segment) => segment.fareFamilies)
  @JoinColumn({ name: 'segmentId' })
  segment: Segment;

  @Column()
  name: string;

  @Column({ nullable: true })
  class: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column()
  currency: string;

  @Column({ default: false })
  baggageIncluded: boolean;

  @Column({ type: 'int', nullable: true })
  baggageQuantity: number;

  @Column({ type: 'int', nullable: true })
  baggageWeight: number; // em kg
}
