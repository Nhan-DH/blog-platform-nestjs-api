import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { RedisService } from './redis.service';

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    set: jest.fn().mockResolvedValue('OK'),
    get: jest.fn(),
    quit: jest.fn().mockResolvedValue('OK'),
  }));
});

describe('RedisService', () => {
  let service: RedisService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: unknown) => {
              if (key === 'REDIS_HOST') return 'localhost';
              if (key === 'REDIS_PORT') return 6379;
              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<RedisService>(RedisService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should blacklist token with TTL', async () => {
    const redisClient = (
      service as unknown as { redisClient: { set: jest.Mock } }
    ).redisClient;
    const setSpy = jest.spyOn(redisClient, 'set');
    await service.blacklistToken('sample-token', 3600);
    expect(setSpy).toHaveBeenCalledWith(
      'blacklist:sample-token',
      'true',
      'EX',
      3600,
    );
  });

  it('should check if token is blacklisted', async () => {
    const redisClient = (
      service as unknown as { redisClient: { get: jest.Mock } }
    ).redisClient;
    const getSpy = jest
      .spyOn(redisClient, 'get')
      .mockResolvedValueOnce('true')
      .mockResolvedValueOnce(null);

    const isBlacklisted1 = await service.isTokenBlacklisted('token1');
    expect(isBlacklisted1).toBe(true);

    const isBlacklisted2 = await service.isTokenBlacklisted('token2');
    expect(isBlacklisted2).toBe(false);
    expect(getSpy).toHaveBeenCalledTimes(2);
  });
});
