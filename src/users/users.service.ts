import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { AttachmentEntity } from '../attachments/entities/attachment.entity';
import { RedisService } from '../redis/redis.service';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserEntity } from './entities/user.entity';

interface DecodedToken {
  exp?: number;
  [key: string]: unknown;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  async register(registerDto: RegisterUserDto): Promise<UserResponseDto> {
    const { username, email, password } = registerDto.user;

    const existingUser = await this.userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      throw new ConflictException('Email or Username already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.userRepository.create({
      username,
      email,
      password: hashedPassword,
      bio: null,
      avatar_attachment_id: null,
    });

    const savedUser = await this.userRepository.save(newUser);
    const token = this.generateJwtToken(savedUser);

    return this.buildUserResponse(savedUser, token);
  }

  async login(loginDto: LoginUserDto): Promise<UserResponseDto> {
    const { email, password } = loginDto.user;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.generateJwtToken(user);
    return this.buildUserResponse(user, token);
  }

  async logout(token: string): Promise<{ message: string }> {
    if (!token) {
      throw new BadRequestException('Token is required');
    }

    const decodedToken = this.jwtService.decode<DecodedToken>(token);
    if (decodedToken && typeof decodedToken.exp === 'number') {
      const currentTime = Math.floor(Date.now() / 1000);
      const ttl = decodedToken.exp - currentTime;
      if (ttl > 0) {
        await this.redisService.blacklistToken(token, ttl);
      }
    }

    // Clear session and invalidate token
    // session.clear();
    return { message: 'Successfully logged out' };
  }

  async getCurrentUser(
    userId: string,
    token?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { avatar: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let userToken = token;
    if (!userToken) {
      userToken = this.generateJwtToken(user);
    }
    return this.buildUserResponse(user, userToken);
  }

  async updateUser(
    userId: string,
    dto: UpdateUserDto,
    avatar?: AttachmentEntity,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { avatar: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (avatar) {
      user.avatar_attachment_id = avatar.id;
      user.avatar = avatar;
    }

    if (dto.username) user.username = dto.username;
    if (dto.email) user.email = dto.email;
    if (dto.bio !== undefined) user.bio = dto.bio;
    if (dto.password) {
      user.password = await bcrypt.hash(dto.password, 10);
    }

    const savedUser = await this.userRepository.save(user);
    const token = this.generateJwtToken(savedUser);
    return this.buildUserResponse(savedUser, token);
  }

  private generateJwtToken(user: UserEntity): string {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
    };
    return this.jwtService.sign(payload, { expiresIn: '1h' });
  }

  private buildUserResponse(user: UserEntity, token: string): UserResponseDto {
    return {
      user: {
        email: user.email,
        token,
        username: user.username,
        bio: user.bio,
        image: user.avatar?.url ?? null,
      },
    };
  }
}
