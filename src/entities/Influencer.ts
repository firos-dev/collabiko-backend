import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { InfluencerPlatform } from './InfluencerPlatform';
import { InfluencerNiche } from './InfluencerNiche';
import { InfluencerAnalytics } from './InfluencerAnalytics';
import { InfluencerPost } from './InfluencerPost';
import { Application } from './Application';
import { SavedCampaign } from './SavedCampaign';

@Entity('influencers')
export class Influencer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  username: string;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  website: string | null;

  @Column({ name: 'cover_image_url', type: 'varchar', length: 500, nullable: true })
  coverImageUrl: string | null;

  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @Column({ name: 'total_followers', type: 'varchar', length: 50, nullable: true })
  totalFollowers: string | null;

  @Column({ name: 'avg_engagement', type: 'decimal', precision: 5, scale: 2, nullable: true })
  avgEngagement: string | null;

  @Column({ name: 'content_rating', type: 'decimal', precision: 3, scale: 2, nullable: true })
  contentRating: string | null;

  @Column({ name: 'response_rate', type: 'varchar', length: 20, nullable: true })
  responseRate: string | null;

  @Column({ name: 'response_time', type: 'varchar', length: 50, nullable: true })
  responseTime: string | null;

  @Column({ name: 'collaborations_count', type: 'int', default: 0 })
  collaborationsCount: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  rating: string | null;

  @Column({ name: 'reviews_count', type: 'int', default: 0 })
  reviewsCount: number;

  @Column({ name: 'price_range', type: 'varchar', length: 50, nullable: true })
  priceRange: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => User, (user) => user.influencer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => InfluencerPlatform, (platform) => platform.influencer)
  platforms: InfluencerPlatform[];

  @OneToMany(() => InfluencerNiche, (niche) => niche.influencer)
  niches: InfluencerNiche[];

  @OneToMany(() => InfluencerAnalytics, (analytics) => analytics.influencer)
  analytics: InfluencerAnalytics[];

  @OneToMany(() => InfluencerPost, (post) => post.influencer)
  posts: InfluencerPost[];

  @OneToMany(() => Application, (application) => application.influencer)
  applications: Application[];

  @OneToMany(() => SavedCampaign, (saved) => saved.influencer)
  savedCampaigns: SavedCampaign[];
}
