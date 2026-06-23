import { HttpException } from '@nestjs/common';
import { ErrorCode } from './error-code.enum';

type HttpExceptionBody = string | { message?: unknown; error?: string };

export function extractHttpExceptionPayload(exception: HttpException) {
  const response = exception.getResponse() as HttpExceptionBody;

  if (typeof response === 'string') {
    return {
      code: ErrorCode.HTTP_EXCEPTION,
      message: response,
      details: undefined,
    };
  }

  const message = Array.isArray(response.message)
    ? 'Validation failed'
    : typeof response.message === 'string'
      ? response.message
      : exception.message;

  return {
    code: Array.isArray(response.message)
      ? ErrorCode.VALIDATION_ERROR
      : ErrorCode.HTTP_EXCEPTION,
    message,
    details: response,
  };
}
