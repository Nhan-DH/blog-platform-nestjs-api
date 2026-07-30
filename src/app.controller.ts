import { Controller, Get } from '@nestjs/common';
import { I18n, I18nContext } from 'nestjs-i18n';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(@I18n() i18n?: I18nContext): string {
    if (i18n) {
      return i18n.t('common.WELCOME');
    }
    return this.appService.getHello();
  }
}
