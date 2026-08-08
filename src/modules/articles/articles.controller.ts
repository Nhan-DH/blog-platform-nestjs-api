import { Controller, Post, Body, UseGuards, Get, Put, Delete, Param, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { ApiBearerAuth, ApiTags, ApiQuery, ApiBody, ApiOperation } from '@nestjs/swagger';

@ApiTags('Articles')
@Controller('articles')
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
  @ApiOperation({ summary: 'Create an article' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        article: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            body: { type: 'string' },
            tagList: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
  })
  async create(
    @CurrentUser('id') userId: string,
    @Body('article') createArticleDto: CreateArticleDto,
  ) {
    const article = await this.articlesService.create(createArticleDto, userId);
    const reloaded = await this.articlesService.findOne(article.slug);
    return this.mapToArticleResponse(reloaded, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get recent articles globally' })
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiQuery({ name: 'tag', required: false, type: String })
  @ApiQuery({ name: 'author', required: false, type: String })
  @ApiQuery({ name: 'favorited', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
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
  @ApiOperation({ summary: 'Get recent articles from users you follow' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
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
  @ApiOperation({ summary: 'Get an article' })
  async findOne(@Param('slug') slug: string) {
    const article = await this.articlesService.findOne(slug);
    return this.mapToArticleResponse(article);
  }

  @Put(':slug')
  @ApiOperation({ summary: 'Update an article' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        article: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            body: { type: 'string' },
          },
        },
      },
    },
  })
  async update(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
    @Body('article') updateArticleDto: UpdateArticleDto,
  ) {
    const article = await this.articlesService.update(slug, updateArticleDto, userId);
    return this.mapToArticleResponse(article, userId);
  }

  @Delete(':slug')
  @ApiOperation({ summary: 'Delete an article' })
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
  @ApiOperation({ summary: 'Favorite an article' })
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
  @ApiOperation({ summary: 'Unfavorite an article' })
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
