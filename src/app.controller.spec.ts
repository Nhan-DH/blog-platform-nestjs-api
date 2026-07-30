import { Test, TestingModule } from '@nestjs/testing';
import { I18nContext } from 'nestjs-i18n';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!" when no i18n context is passed', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });

    it('should return translated welcome message when i18n context is provided', () => {
      const mockI18n = {
        t: jest.fn().mockReturnValue('Welcome to our Blog Platform API!'),
      } as unknown as I18nContext;

      expect(appController.getHello(mockI18n)).toBe(
        'Welcome to our Blog Platform API!',
      );
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(mockI18n.t).toHaveBeenCalledWith('common.WELCOME');
    });
  });
});
