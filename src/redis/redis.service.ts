import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.client = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
    });
  }

  onModuleDestroy() {
    this.client.disconnect();
  }

  async blacklistToken(token: string, ttlInSeconds: number): Promise<void> {
    if (ttlInSeconds > 0) {
      await this.client.set(`blacklist:${token}`, '1', 'EX', ttlInSeconds);
    } else {
      await this.client.set(`blacklist:${token}`, '1');
    }
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const result = await this.client.get(`blacklist:${token}`);
    return result === '1';
  }
}
