import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { noCache } from '../common/decorators/no-cache.decorator';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

const LOGIN_THROTTLE_TTL_MS = 60000;
const LOGIN_THROTTLE_LIMIT = 5;

@ApiTags('Users')
@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
  ): Promise<{ message: string }> {
    const token = authHeader
      ? authHeader.replace(/^(Bearer|Token)\s+/i, '')
      : '';
    // session.clear();
    return this.usersService.logout(token);
  }

  @ApiOperation({ summary: 'Get current user profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @noCache()
  @Get('user')
  async getCurrentUser(
    @CurrentUser('id') userId: number,
    @Headers('authorization') authHeader: string,
  ): Promise<UserResponseDto> {
    const token = authHeader
      ? authHeader.replace(/^(Bearer|Token)\s+/i, '')
      : '';
    return this.usersService.getCurrentUser(userId, token);
  }
}
