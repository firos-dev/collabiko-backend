import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ApplicationStatus } from '../types/enums';
import { Campaign } from './Campaign';
import { Influencer } from './Influencer';
import { Payment } from './Payment';

@Entity('applications')
@Unique(['campaignId', 'influencerId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({ name: 'cover_letter', type: 'text', nullable: true })
  coverLetter: string | null;

  @Column({ name: 'proposed_content', type: 'text', nullable: true })
  proposedContent: string | null;

  @Column({ type: 'text', nullable: true })
  deliverables: string | null;

  @Column({ type: 'text', nullable: true })
  timeline: string | null;

  @Column({ name: 'social_links', type: 'text', nullable: true })
  socialLinks: string | null;

  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING,
  })
  status: ApplicationStatus;

  @Column({ name: 'proposed_price', type: 'decimal', precision: 12, scale: 2, nullable: true })
  proposedPrice: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Campaign, (campaign) => campaign.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;

  @ManyToOne(() => Influencer, (influencer) => influencer.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;

  @OneToMany(() => Payment, (payment) => payment.application)
  payments: Payment[];
}
