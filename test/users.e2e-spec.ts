import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestHelper } from './setup';
import { App } from 'supertest/types';

describe('UsersController (e2e)', () => {
  let app: INestApplication<App>;
  let helper: TestHelper;
  let fakeUser: any;
  let authToken: string;

  beforeAll(async () => {
    helper = new TestHelper();
    app = await helper.initApp();
  });

  afterAll(async () => {
    await helper.closeApp();
  });

  beforeEach(async () => {
    // Truncate DB before each test case
    await helper.truncateDb();
    
    // Fake data setup for each test
    fakeUser = {
      user: {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@test.com`,
        password: 'password123',
      },
    };
  });

  it('/api/users (POST) - should register a new user', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send(fakeUser)
      .expect(201);

    expect(response.body.user).toBeDefined();
    expect(response.body.user.username).toEqual(fakeUser.user.username);
    expect(response.body.user.email).toEqual(fakeUser.user.email);
    expect(response.body.user.token).toBeDefined();
  });

  it('/api/users/login (POST) - should login an existing user', async () => {
    // 1. Register first
    await request(app.getHttpServer())
      .post('/api/users')
      .send(fakeUser)
      .expect(201);

    // 2. Login
    const response = await request(app.getHttpServer())
      .post('/api/users/login')
      .send({
        user: {
          email: fakeUser.user.email,
          password: fakeUser.user.password,
        },
      })
      .expect(200); 

    expect(response.body.user).toBeDefined();
    expect(response.body.user.token).toBeDefined();
    authToken = response.body.user.token;
  });

  it('/api/user (GET) - should get current user info using token', async () => {
    // 1. Register
    const registerResponse = await request(app.getHttpServer())
      .post('/api/users')
      .send(fakeUser)
      .expect(201);
      
    const token = registerResponse.body.user.token;

    // 2. Fetch User
    const response = await request(app.getHttpServer())
      .get('/api/user')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.user).toBeDefined();
    expect(response.body.user.email).toEqual(fakeUser.user.email);
    expect(response.body.user.username).toEqual(fakeUser.user.username);
  });
});
