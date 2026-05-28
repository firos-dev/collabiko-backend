import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Campaign } from './Campaign';

@Entity('campaign_deliverables')
export class CampaignDeliverable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'sort_order', type: 'int', nullable: true })
  sortOrder: number | null;

  @ManyToOne(() => Campaign, (campaign) => campaign.deliverables, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;
}
