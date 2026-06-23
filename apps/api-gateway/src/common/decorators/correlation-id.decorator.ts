import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { CorrelatedRequest } from '../correlation/correlation-id.middleware';

export const CorrelationId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<CorrelatedRequest>();
    return request.correlationId;
  },
);
