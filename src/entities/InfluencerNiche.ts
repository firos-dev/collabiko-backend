import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Influencer } from './Influencer';

@Entity('influencer_niches')
@Unique(['influencerId', 'niche'])
export class InfluencerNiche {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'influencer_id', type: 'uuid' })
  influencerId: string;

  @Column({ type: 'varchar', length: 100 })
  niche: string;

  @ManyToOne(() => Influencer, (influencer) => influencer.niches, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencer_id' })
  influencer: Influencer;
}
