import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

/**
 * PricedOption Entity
 * Representa uma opção de voo tarifada com expiração
 */
@Entity('priced_options')
export class PricedOption {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  flightOptionId: string;

  @Column()
  fareFamilyId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column()
  currency: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ default: false })
  expired: boolean;
}
