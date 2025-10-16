import { FlightOption } from './flight-option.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';

/**
 * SearchSession Entity
 * Representa uma sessão de busca de voos
 */
@Entity('search_sessions')
export class SearchSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  origin: string;

  @Column()
  destination: string;

  @Column({ type: 'date' })
  departureDate: Date;

  @Column({ type: 'date', nullable: true })
  returnDate: Date;

  @Column({ type: 'int' })
  passengers: number;

  @Column({ default: 'OW' })
  tripType: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => FlightOption, (option) => option.searchSession, {
    cascade: true,
  })
  flightOptions: FlightOption[];
}
