import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { RedisService } from '../redis/redis.service';
import { UserEntity } from './entities/user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let userRepositoryMock: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let jwtServiceMock: { sign: jest.Mock; decode: jest.Mock };
  let redisServiceMock: {
    blacklistToken: jest.Mock;
    isTokenBlacklisted: jest.Mock;
  };

  beforeEach(async () => {
    userRepositoryMock = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    jwtServiceMock = {
      sign: jest.fn().mockReturnValue('mocked_jwt_token'),
      decode: jest.fn(),
    };

    redisServiceMock = {
      blacklistToken: jest.fn().mockResolvedValue(undefined),
      isTokenBlacklisted: jest.fn().mockResolvedValue(false),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: userRepositoryMock,
        },
        {
          provide: JwtService,
          useValue: jwtServiceMock,
        },
        {
          provide: RedisService,
          useValue: redisServiceMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      userRepositoryMock.findOne.mockResolvedValue(null);
      userRepositoryMock.create.mockImplementation(
        (dto: Record<string, unknown>) => ({
          id: 1,
          ...dto,
          created_at: new Date(),
          updated_at: new Date(),
        }),
      );
      userRepositoryMock.save.mockResolvedValue({
        id: 1,
        username: 'john',
        email: 'john@example.com',
        password: 'hashed_password',
        bio: null,
        image: null,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const result = await service.register({
        user: {
          username: 'john',
          email: 'john@example.com',
          password: 'password123',
        },
      });

      expect(result.user.username).toBe('john');
      expect(result.user.email).toBe('john@example.com');
      expect(result.user.token).toBe('mocked_jwt_token');
    });

    it('should throw ConflictException if user already exists', async () => {
      userRepositoryMock.findOne.mockResolvedValue({ id: 1 });

      await expect(
        service.register({
          user: {
            username: 'john',
            email: 'john@example.com',
            password: 'password123',
          },
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      userRepositoryMock.findOne.mockResolvedValue({
        id: 1,
        username: 'john',
        email: 'john@example.com',
        password: hashedPassword,
        bio: null,
        image: null,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const result = await service.login({
        user: {
          email: 'john@example.com',
          password: 'password123',
        },
      });

      expect(result.user.email).toBe('john@example.com');
      expect(result.user.token).toBe('mocked_jwt_token');
    });

    it('should throw UnauthorizedException for invalid email or password', async () => {
      userRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        service.login({
          user: {
            email: 'wrong@example.com',
            password: 'password123',
          },
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should blacklist token with remaining TTL', async () => {
      const futureExp = Math.floor(Date.now() / 1000) + 1000;
      jwtServiceMock.decode.mockReturnValue({ exp: futureExp });

      const result = await service.logout('valid_token');

      expect(redisServiceMock.blacklistToken).toHaveBeenCalledWith(
        'valid_token',
        expect.any(Number),
      );
      expect(result.message).toBe('Successfully logged out');
    });
  });
});
