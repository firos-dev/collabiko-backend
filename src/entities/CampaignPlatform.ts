import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Platform } from '../types/enums';
import { Campaign } from './Campaign';

@Entity('campaign_platforms')
@Unique(['campaignId', 'platform'])
export class CampaignPlatform {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({
    type: 'enum',
    enum: Platform,
  })
  platform: Platform;

  @ManyToOne(() => Campaign, (campaign) => campaign.platforms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;
}
