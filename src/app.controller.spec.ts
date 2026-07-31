import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const mockAppService = {
      getHello: jest.fn().mockReturnValue('Welcome to our Blog Platform API!'),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: mockAppService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('root', () => {
    it('should call appService.getHello and return translated message', () => {
      expect(appController.getHello()).toBe(
        'Welcome to our Blog Platform API!',
      );
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(appService.getHello).toHaveBeenCalled();
    });
  });
});
