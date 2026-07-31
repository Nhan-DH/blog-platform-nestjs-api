import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { RedisService } from '../redis/redis.service';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserEntity } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async register(dto: RegisterUserDto): Promise<UserResponseDto> {
    const { username, email, password } = dto.user;

    const existingUser = await this.userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('Email has already been taken');
      }
      throw new ConflictException('Username has already been taken');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      username,
      email,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(user);
    const token = this.generateToken(savedUser);

    return this.buildUserResponse(savedUser, token);
  }

  async login(dto: LoginUserDto): Promise<UserResponseDto> {
    const { email, password } = dto.user;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.generateToken(user);

    return this.buildUserResponse(user, token);
  }

  async logout(token: string): Promise<{ message: string }> {
    try {
      const decoded: unknown = this.jwtService.decode(token);
      const currentTime = Math.floor(Date.now() / 1000);
      let ttl = 86400;

      if (
        decoded &&
        typeof decoded === 'object' &&
        'exp' in decoded &&
        typeof (decoded as Record<string, unknown>).exp === 'number'
      ) {
        const exp = (decoded as Record<string, number>).exp;
        ttl = exp - currentTime;
      }

      await this.redisService.blacklistToken(token, Math.max(ttl, 0));
    } catch {
      await this.redisService.blacklistToken(token, 86400);
    }

    return { message: 'Logged out successfully' };
  }

  getCurrentUser(user: UserEntity & { token: string }): UserResponseDto {
    return this.buildUserResponse(user, user.token);
  }

  private generateToken(user: UserEntity): string {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
    };
    return this.jwtService.sign(payload);
  }

  private buildUserResponse(user: UserEntity, token: string): UserResponseDto {
    return {
      user: {
        email: user.email,
        token,
        username: user.username,
        bio: user.bio,
        image: user.image,
      },
    };
  }
}
