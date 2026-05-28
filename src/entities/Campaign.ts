import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { CampaignStatus } from '../types/enums';
import { Brand } from './Brand';
import { CampaignPlatform } from './CampaignPlatform';
import { CampaignContentType } from './CampaignContentType';
import { CampaignDeliverable } from './CampaignDeliverable';
import { CampaignNiche } from './CampaignNiche';
import { Application } from './Application';
import { Message } from './Message';
import { SavedCampaign } from './SavedCampaign';

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'brand_id', type: 'uuid' })
  brandId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 100 })
  category: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  niche: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  budget: string | null;

  @Column({ name: 'budget_min', type: 'decimal', precision: 12, scale: 2, nullable: true })
  budgetMin: string | null;

  @Column({ name: 'budget_max', type: 'decimal', precision: 12, scale: 2, nullable: true })
  budgetMax: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  duration: string | null;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: Date | null;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: Date | null;

  @Column({ type: 'date', nullable: true })
  deadline: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Column({ name: 'target_audience', type: 'text', nullable: true })
  targetAudience: string | null;

  @Column({ type: 'text', nullable: true })
  requirements: string | null;

  @Column({ name: 'min_followers', type: 'varchar', length: 50, nullable: true })
  minFollowers: string | null;

  @Column({ name: 'max_followers', type: 'varchar', length: 50, nullable: true })
  maxFollowers: string | null;

  @Column({ name: 'engagement_requirement', type: 'varchar', length: 50, nullable: true })
  engagementRequirement: string | null;

  @Column({
    type: 'enum',
    enum: CampaignStatus,
    default: CampaignStatus.OPEN,
  })
  status: CampaignStatus;

  @Column({ name: 'applicants_count', type: 'int', default: 0 })
  applicantsCount: number;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true, default: null })
  deletedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Brand, (brand) => brand.campaigns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'brand_id' })
  brand: Brand;

  @OneToMany(() => CampaignPlatform, (cp) => cp.campaign)
  platforms: CampaignPlatform[];

  @OneToMany(() => CampaignContentType, (ct) => ct.campaign)
  contentTypes: CampaignContentType[];

  @OneToMany(() => CampaignDeliverable, (d) => d.campaign)
  deliverables: CampaignDeliverable[];

  @OneToMany(() => CampaignNiche, (n) => n.campaign)
  niches: CampaignNiche[];

  @OneToMany(() => Application, (application) => application.campaign)
  applications: Application[];

  @OneToMany(() => Message, (message) => message.campaign)
  messages: Message[];

  @OneToMany(() => SavedCampaign, (saved) => saved.campaign)
  savedBy: SavedCampaign[];
}
