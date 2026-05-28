import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Platform } from '../types/enums';
import { Influencer } from './Influencer';

@Entity('influencer_platforms')
@Unique(['influencerId', 'platform'])
export class InfluencerPlatform {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({
    type: 'enum',
    enum: Platform,
  })
  platform: Platform;

  @Column({ name: 'handle_url', type: 'varchar', length: 500, nullable: true })
  handleUrl: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  followers: string | null;

  @Column({ name: 'engagement_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  engagementRate: string | null;

  @Column({ name: 'avg_likes', type: 'varchar', length: 20, nullable: true })
  avgLikes: string | null;

  @Column({ name: 'avg_comments', type: 'varchar', length: 20, nullable: true })
  avgComments: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.platforms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;
}
