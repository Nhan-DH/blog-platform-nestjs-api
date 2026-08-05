import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly redisClient: Redis;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = this.configService.get<number>('REDIS_PORT', 6379);
    const password =
      this.configService.get<string>('REDIS_PASSWORD') || undefined;

    this.redisClient = new Redis({
      host,
      port,
      password,
      lazyConnect: false,
    });
  }

  async blacklistToken(token: string, ttlInSeconds: number): Promise<void> {
    if (ttlInSeconds <= 0) return;
    const key = `blacklist:${token}`;
    await this.redisClient.set(key, 'true', 'EX', ttlInSeconds);
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const key = `blacklist:${token}`;
    const result = await this.redisClient.get(key);
    return result !== null;
  }

  async onModuleDestroy(): Promise<void> {
    await this.redisClient.quit();
  }
}
