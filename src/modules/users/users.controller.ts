import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AttachmentsService } from '../attachments/attachments.service';
import { CurrentUser } from '../../auth/current-user.decorator';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { noCache } from '../../common/decorators/no-cache.decorator';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

const LOGIN_THROTTLE_TTL_MS = 60000;
const LOGIN_THROTTLE_LIMIT = 5;
const MAX_AVATAR_SIZE = 10 * 1024 * 1024; // 10MB

@ApiTags('Users')
@Controller()
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly attachmentsService: AttachmentsService,
  ) {}

  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, type: UserResponseDto })
  @Post('users')
  async register(
    @Body() registerDto: RegisterUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.register(registerDto);
  }

  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: LOGIN_THROTTLE_LIMIT, ttl: LOGIN_THROTTLE_TTL_MS } })
  @HttpCode(HttpStatus.OK)
  @noCache()
  @Post('users/login')
  async login(@Body() loginDto: LoginUserDto): Promise<UserResponseDto> {
    return this.usersService.login(loginDto);
  }

  @ApiOperation({ summary: 'Logout current user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @noCache()
  @Post('users/logout')
  async logout(
    @Headers('authorization') authHeader: string,
    @Req() req: any,
  ): Promise<{ message: string }> {
    if (req.session && typeof req.session.destroy === 'function') {
      req.session.destroy();
    }
    const token = authHeader
      ? authHeader.replace(/^(Bearer|Token)\s+/i, '')
      : '';
    return this.usersService.logout(token);
  }

  @ApiOperation({ summary: 'Get current user profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @noCache()
  @Get('user')
  async getCurrentUser(
    @CurrentUser('id') userId: string,
    @Headers('authorization') authHeader: string,
  ): Promise<UserResponseDto> {
    const token = authHeader
      ? authHeader.replace(/^(Bearer|Token)\s+/i, '')
      : '';
    return this.usersService.getCurrentUser(userId, token);
  }

  @ApiOperation({ summary: 'Update current user' })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: MAX_AVATAR_SIZE } }))
  @Put('user')
  async updateUser(
    @CurrentUser('id') userId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_AVATAR_SIZE }),
          new FileTypeValidator({ fileType: /^(image\/jpeg|image\/png|image\/jpg)$/ }),
        ],
        fileIsRequired: false,
      }),
    ) file: Express.Multer.File,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    let avatar: Awaited<ReturnType<AttachmentsService['saveAvatar']>> | undefined;
    if (file) {
      avatar = await this.attachmentsService.saveAvatar(file, userId);
    }
    return this.usersService.updateUser(userId, dto, avatar);
  }
}
