import { Controller, Post, Body, UseGuards, Get, Delete, Param } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { ApiBearerAuth, ApiTags, ApiBody, ApiOperation } from '@nestjs/swagger';

@ApiTags('Comments')
@Controller('articles/:slug/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  private mapToCommentResponse(comment: any, userId?: string) {
    return {
      id: comment.id,
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
      body: comment.body,
      author: {
        username: comment.author.username,
        bio: comment.author.bio,
        image: comment.author.avatar ? comment.author.avatar.url : null,
        following: false, // simplified for now
      },
    };
  }

  @Post()
  @ApiOperation({ summary: 'Add a comment to an article' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        comment: {
          type: 'object',
          properties: {
            body: { type: 'string' },
          },
        },
      },
    },
  })
  async create(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
    @Body('comment') createCommentDto: CreateCommentDto,
  ) {
    const comment = await this.commentsService.create(slug, createCommentDto, userId);
    return { comment: this.mapToCommentResponse(comment, userId) };
  }

  @Get()
  @ApiOperation({ summary: 'Get comments from an article' })
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  async findAll(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string | undefined,
  ) {
    const comments = await this.commentsService.findAll(slug);
    return {
      comments: comments.map(comment => this.mapToCommentResponse(comment, userId)),
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.commentsService.remove(slug, id, userId);
    return { message: 'Comment deleted successfully' };
  }
}
