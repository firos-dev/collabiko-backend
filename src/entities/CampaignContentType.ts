import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Campaign } from './Campaign';

@Entity('campaign_content_types')
@Unique(['campaignId', 'contentType'])
export class CampaignContentType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({ name: 'content_type', type: 'varchar', length: 100 })
  contentType: string;

  @ManyToOne(() => Campaign, (campaign) => campaign.contentTypes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;
}
