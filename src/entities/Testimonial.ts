import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Check,
} from 'typeorm';

@Entity('testimonials')
@Check('"rating" >= 1 AND "rating" <= 5')
export class Testimonial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  role: string | null;

  @Column({ name: 'avatar_url', type: 'varchar', length: 500, nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'text' })
  quote: string;

  @Column({ type: 'int' })
  rating: number;

  @Column({ name: 'display_order', type: 'int', nullable: true })
  displayOrder: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
