import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('follows')
export class FollowEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  follower_id: string;

  @Column({ type: 'uuid' })
  following_id: string;

  @CreateDateColumn()
  created_at: Date;
}
