import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Influencer } from './Influencer';
import { Campaign } from './Campaign';

@Entity('saved_campaigns')
@Unique(['influencerId', 'campaignId'])
export class SavedCampaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({ name: 'saved_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  savedAt: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.savedCampaigns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;

  @ManyToOne(() => Campaign, (campaign) => campaign.savedBy, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;
}
