import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleEntity } from './articles.entity';
import { UserEntity } from '../users/users.entity';
import { FollowEntity } from '../follows/follows.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(ArticleEntity)
    private articleRepository: Repository<ArticleEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(FollowEntity)
    private followRepository: Repository<FollowEntity>,
  ) {}

  async create(createArticleDto: CreateArticleDto, userId: string): Promise<ArticleEntity> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const article = this.articleRepository.create({
      ...createArticleDto,
      author: user,
    });

    return this.articleRepository.save(article);
  }

  async findAll(query: any): Promise<ArticleEntity[]> {
    const { tag, author, favorited, limit = 20, offset = 0 } = query;

    const queryBuilder = this.articleRepository.createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.favoritedBy', 'favoritedBy')
      .orderBy('article.created_at', 'DESC')
      .take(limit)
      .skip(offset);

    if (tag) {
      queryBuilder.andWhere(':tag = ANY(article.tagList)', { tag });
    }

    if (author) {
      const authorUser = await this.userRepository.findOne({ where: { username: author } });
      if (authorUser) {
        queryBuilder.andWhere('article.author_id = :authorId', { authorId: authorUser.id });
      }
    }

    if (favorited) {
      const favoritedUser = await this.userRepository.findOne({ where: { username: favorited } });
      if (favoritedUser) {
        queryBuilder.andWhere('favoritedBy.id = :favoritedUserId', { favoritedUserId: favoritedUser.id });
      }
    }

    return queryBuilder.getMany();
  }

  async getFeed(userId: string, query: any): Promise<ArticleEntity[]> {
    const { limit = 20, offset = 0 } = query;

    const follows = await this.followRepository.find({
      where: { follower_id: userId },
    });

    if (follows.length === 0) {
      return [];
    }

    const followingIds = follows.map(f => f.following_id);

    return this.articleRepository.createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.favoritedBy', 'favoritedBy')
      .where('article.author_id IN (:...followingIds)', { followingIds })
      .orderBy('article.created_at', 'DESC')
      .take(limit)
      .skip(offset)
      .getMany();
  }

  async findOne(slug: string): Promise<ArticleEntity> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: { author: true, favoritedBy: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  async update(slug: string, updateArticleDto: UpdateArticleDto, userId: string): Promise<ArticleEntity> {
    const article = await this.findOne(slug);

    if (article.author.id !== userId) {
      throw new ForbiddenException('You can only update your own articles');
    }

    Object.assign(article, updateArticleDto);
    return this.articleRepository.save(article);
  }

  async remove(slug: string, userId: string): Promise<void> {
    const article = await this.findOne(slug);

    if (article.author.id !== userId) {
      throw new ForbiddenException('You can only delete your own articles');
    }

    await this.articleRepository.remove(article);
  }

  async favorite(slug: string, userId: string): Promise<ArticleEntity> {
    const article = await this.findOne(slug);
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isFavorited = article.favoritedBy.some(u => u.id === user.id);
    if (!isFavorited) {
      article.favoritedBy.push(user);
      await this.articleRepository.save(article);
    }

    return article;
  }

  async unfavorite(slug: string, userId: string): Promise<ArticleEntity> {
    const article = await this.findOne(slug);
    
    article.favoritedBy = article.favoritedBy.filter(u => u.id !== userId);
    await this.articleRepository.save(article);

    return article;
  }
}
