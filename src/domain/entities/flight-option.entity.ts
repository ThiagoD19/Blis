import { SearchSession } from './search-session.entity';
import { Segment } from './segment.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

/**
 * FlightOption Entity
 * Representa uma opção de voo retornada na busca
 */
@Entity('flight_options')
export class FlightOption {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  searchSessionId: string;

  @ManyToOne(() => SearchSession, (session) => session.flightOptions)
  @JoinColumn({ name: 'searchSessionId' })
  searchSession: SearchSession;

  @Column()
  direction: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column()
  currency: string;

  @Column()
  providerId: string;

  @Column()
  providerName: string;

  @OneToMany(() => Segment, (segment) => segment.flightOption, {
    cascade: true,
  })
  segments: Segment[];
}
