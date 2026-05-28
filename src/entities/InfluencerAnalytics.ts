import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Influencer } from './Influencer';

@Entity('influencer_analytics')
export class InfluencerAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({ name: 'metric_type', type: 'varchar', length: 50 })
  metricType: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  period: string | null;

  @Column({ name: 'period_date', type: 'date', nullable: true })
  periodDate: Date | null;

  @Column({ type: 'decimal', precision: 15, scale: 4, nullable: true })
  value: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  platform: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.analytics, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;
}
