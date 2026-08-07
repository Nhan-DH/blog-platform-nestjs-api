import { Controller, Post, Body, UseGuards, Get, Put, Delete, Param, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Articles')
@Controller('api/articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  private mapToArticleResponse(article: any, userId?: string) {
    return {
      article: {
        slug: article.slug,
        title: article.title,
        description: article.description,
        body: article.body,
        tagList: article.tagList,
        createdAt: article.created_at,
        updatedAt: article.updated_at,
        favorited: article.favoritedBy ? article.favoritedBy.some(u => u.id === userId) : false,
        favoritesCount: article.favoritedBy ? article.favoritedBy.length : 0,
        author: {
          username: article.author.username,
          bio: article.author.bio,
          image: article.author.avatar ? article.author.avatar.url : null,
          following: false, // simplified for now
        },
      },
    };
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async create(
    @CurrentUser('id') userId: string,
    @Body('article') createArticleDto: CreateArticleDto,
  ) {
    const article = await this.articlesService.create(createArticleDto, userId);
    // Reload to get relations if needed, or assume service handles it
    const reloaded = await this.articlesService.findOne(article.slug);
    return this.mapToArticleResponse(reloaded, userId);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  async findAll(
    @CurrentUser('id') userId: string | undefined,
    @Query() query: any,
  ) {
    const articles = await this.articlesService.findAll(query);
    return {
      articles: articles.map(article => this.mapToArticleResponse(article, userId).article),
      articlesCount: articles.length,
    };
  }

  @Get('feed')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getFeed(
    @CurrentUser('id') userId: string,
    @Query() query: any,
  ) {
    const articles = await this.articlesService.getFeed(userId, query);
    return {
      articles: articles.map(article => this.mapToArticleResponse(article, userId).article),
      articlesCount: articles.length,
    };
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    const article = await this.articlesService.findOne(slug);
    return this.mapToArticleResponse(article);
  }

  @Put(':slug')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
    @Body('article') updateArticleDto: UpdateArticleDto,
  ) {
    const article = await this.articlesService.update(slug, updateArticleDto, userId);
    return this.mapToArticleResponse(article, userId);
  }

  @Delete(':slug')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.articlesService.remove(slug, userId);
    return { message: 'Article deleted successfully' };
  }

  @Post(':slug/favorite')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async favorite(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    const article = await this.articlesService.favorite(slug, userId);
    return this.mapToArticleResponse(article, userId);
  }

  @Delete(':slug/favorite')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async unfavorite(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    const article = await this.articlesService.unfavorite(slug, userId);
    return this.mapToArticleResponse(article, userId);
  }
}
