import {
  ArgumentsHost,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { InvalidCredentialsException } from '../../auth/errors/invalid-credentials.exception';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  function createHost() {
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/api/auth/login' }),
        getResponse: () => ({ status }),
      }),
    } as ArgumentsHost;

    return { host, status, json };
  }

  it('maps domain exceptions to a uniform response', () => {
    const { host, status, json } = createHost();

    filter.catch(new InvalidCredentialsException(), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
        path: '/api/auth/login',
      }),
    );
  });

  it('maps validation exceptions to a uniform response', () => {
    const { host, status, json } = createHost();

    filter.catch(
      new BadRequestException({
        message: ['email must be an email'],
        error: 'Bad Request',
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        path: '/api/auth/login',
      }),
    );
  });
});
