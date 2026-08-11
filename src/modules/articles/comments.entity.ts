import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../users/users.entity';
import { ArticleEntity } from './articles.entity';

@Entity('comments')
export class CommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'uuid' })
  author_id: string;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn({ name: 'author_id' })
  author: UserEntity;

  @Column({ type: 'uuid' })
  article_id: string;

  @ManyToOne(() => ArticleEntity, article => article.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id' })
  article: ArticleEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
