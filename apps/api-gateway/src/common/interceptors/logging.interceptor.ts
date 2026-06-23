import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { CorrelatedRequest } from '../correlation/correlation-id.middleware';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<CorrelatedRequest>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap(() =>
        this.logger.log(
          `[correlationId=${request.correlationId}] ${request.method} ${request.url} ${Date.now() - startedAt}ms`,
        ),
      ),
    );
  }
}
