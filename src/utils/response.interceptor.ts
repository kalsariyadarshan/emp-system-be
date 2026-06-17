import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { map, timeout, catchError } from 'rxjs/operators';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly i18n: I18nService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const url = request?.url || '';
    const isExcludedRoute =
      url.includes('/company/backup/full-database') ||
      url.includes('/client-company-attendance/bulk-monthly') ||
      url.includes('/client-company-attendance/bulk-daily');

    // Add mobile-friendly headers
    response.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.setHeader('Pragma', 'no-cache');
    response.setHeader('Expires', '0');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('X-XSS-Protection', '1; mode=block');

    // Headers to help with mobile data connections
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('Keep-Alive', 'timeout=5, max=1000');

    const responsePipeline = next.handle().pipe(
      map((data) => {
        // You can add custom response formatting logic here
        // For example, standardizing response structure or adding metadata
        return data;
      }),
      catchError((error) => {
        // Handle timeout errors gracefully for mobile connections
        if (error.name === 'TimeoutError') {
          response.setHeader(
            'X-Timeout-Error',
            'Request timeout - please retry',
          );
        }
        return throwError(() => error);
      }),
    );

    if (isExcludedRoute) {
      return responsePipeline;
    }

    return responsePipeline.pipe(timeout(30000)); // 30 second timeout for normal APIs
  }
}
