import { applyDecorators, Header, UseInterceptors } from '@nestjs/common';
import { NoCacheInterceptor } from '../interceptors/no-cache.interceptor';

const CACHE_CONTROL_HEADER = 'Cache-Control';
const CACHE_CONTROL_VALUE =
  'no-store, no-cache, must-revalidate, proxy-revalidate';
const PRAGMA_HEADER = 'Pragma';
const PRAGMA_VALUE = 'no-cache';
const EXPIRES_HEADER = 'Expires';
const EXPIRES_VALUE = '0';

export function noCache() {
  return applyDecorators(
    Header(CACHE_CONTROL_HEADER, CACHE_CONTROL_VALUE),
    Header(PRAGMA_HEADER, PRAGMA_VALUE),
    Header(EXPIRES_HEADER, EXPIRES_VALUE),
    UseInterceptors(NoCacheInterceptor),
  );
}

// Export alias NoCache for backward compatibility if needed
export const NoCache = noCache;
