import { FlightOption } from './flight-option.entity';
import { FareFamily } from './fare-family.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

/**
 * Segment Entity
 * Representa um trecho/segmento de voo
 */
@Entity('segments')
export class Segment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  flightOptionId: string;

  @ManyToOne(() => FlightOption, (option) => option.segments)
  @JoinColumn({ name: 'flightOptionId' })
  flightOption: FlightOption;

  @Column()
  carrier: string;

  @Column()
  flightNumber: string;

  @Column()
  origin: string;

  @Column()
  destination: string;

  @Column({ type: 'timestamp' })
  departureTime: Date;

  @Column({ type: 'timestamp' })
  arrivalTime: Date;

  @Column({ type: 'int' })
  durationMinutes: number;

  @OneToMany(() => FareFamily, (fare) => fare.segment, { cascade: true })
  fareFamilies: FareFamily[];
}
