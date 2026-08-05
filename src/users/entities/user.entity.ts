import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AttachmentEntity } from '../../attachments/entities/attachment.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ type: 'text', nullable: true, default: null })
  bio: string | null;

  @Column({ type: 'uuid', nullable: true, default: null })
  avatar_attachment_id: string | null;

  @OneToOne(() => AttachmentEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'avatar_attachment_id' })
  avatar: AttachmentEntity | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
