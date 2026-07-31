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
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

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
  @HttpCode(HttpStatus.OK)
  @Post('users/login')
  async login(@Body() loginDto: LoginUserDto): Promise<UserResponseDto> {
    return this.usersService.login(loginDto);
  }

  @ApiOperation({ summary: 'Logout current user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('users/logout')
  async logout(
    @Headers('authorization') authHeader: string,
  ): Promise<{ message: string }> {
    const token = authHeader
      ? authHeader.replace(/^(Bearer|Token)\s+/i, '')
      : '';
    return this.usersService.logout(token);
  }

  @ApiOperation({ summary: 'Get current user profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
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
