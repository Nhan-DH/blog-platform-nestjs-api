import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

export class TestHelper {
  private app: INestApplication;
  private moduleFixture: TestingModule;
  private dataSource: DataSource;

  async initApp(): Promise<INestApplication> {
    this.moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    this.app = this.moduleFixture.createNestApplication();
    
    this.app.setGlobalPrefix('api');
    this.app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await this.app.init();
    
    this.dataSource = this.app.get(DataSource);
    return this.app;
  }

  async closeApp() {
    if (this.app) {
      await this.app.close();
    }
  }

  getApp() {
    return this.app;
  }

  async truncateDb() {
    const entities = this.dataSource.entityMetadatas;
    for (const entity of entities) {
      const repository = this.dataSource.getRepository(entity.name);
      await repository.query(`TRUNCATE TABLE "${entity.tableName}" CASCADE;`);
    }
  }

  async seedFakeUser(override: any = {}) {
    // We can use the dataSource to insert directly
    const userRepository = this.dataSource.getRepository('UserEntity');
    const defaultUser = {
      username: 'e2e_test_user',
      email: 'e2e@test.com',
      password: 'password123', // In a real app we'd hash it or test the register endpoint instead
      bio: 'E2E Tester',
      ...override,
    };
    
    // Actually, testing register first is better, but if we need a seeded user:
    const user = userRepository.create(defaultUser);
    await userRepository.save(user);
    return user;
  }
}
