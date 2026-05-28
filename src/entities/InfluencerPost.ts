import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Influencer } from './Influencer';

@Entity('influencer_posts')
export class InfluencerPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ name: 'likes_count', type: 'int', nullable: true })
  likesCount: number | null;

  @Column({ name: 'comments_count', type: 'int', nullable: true })
  commentsCount: number | null;

  @Column({ name: 'shares_count', type: 'int', nullable: true })
  sharesCount: number | null;

  @Column({ name: 'posted_at', type: 'timestamp', nullable: true })
  postedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Influencer, (influencer) => influencer.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;
}
