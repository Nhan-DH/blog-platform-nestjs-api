import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../auth/current-user.decorator';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt-auth.guard';
import { ProfileResponseDto } from './dto/profile-response.dto';
import { ProfilesService } from './profiles.service';

@ApiTags('Profiles')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @ApiOperation({ summary: 'Get profile by username' })
  @ApiResponse({ status: 200, type: ProfileResponseDto })
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username')
  async getProfile(
    @Param('username') username: string,
    @CurrentUser('id') currentUserId?: string,
  ): Promise<ProfileResponseDto> {
    const profile = await this.profilesService.getProfile(
      username,
      currentUserId,
    );
    return { profile };
  }

  @ApiOperation({ summary: 'Follow a user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(':username/follow')
  async follow(
    @Param('username') username: string,
    @CurrentUser('id') currentUserId: string,
  ): Promise<ProfileResponseDto> {
    const profile = await this.profilesService.follow(
      currentUserId,
      username,
    );
    return { profile };
  }

  @ApiOperation({ summary: 'Unfollow a user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':username/follow')
  async unfollow(
    @Param('username') username: string,
    @CurrentUser('id') currentUserId: string,
  ): Promise<ProfileResponseDto> {
    const profile = await this.profilesService.unfollow(
      currentUserId,
      username,
    );
    return { profile };
  }
}
