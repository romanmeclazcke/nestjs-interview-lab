import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { Response } from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('App (e2e)', () => {
  let app: INestApplication;
  let httpServer: Parameters<typeof request>[0];

  beforeAll(async () => {
    process.env.DATABASE_PATH = ':memory:';
    process.env.JWT_SECRET = 'test-secret';
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
    const server = app.getHttpAdapter().getInstance() as unknown;
    httpServer = server as Parameters<typeof request>[0];
  });

  afterAll(() => app.close());

  it('/api/health (GET)', () =>
    request(httpServer)
      .get('/api/health')
      .expect(200)
      .expect((response: Response) =>
        expect((response.body as unknown as { status: string }).status).toBe(
          'ok',
        ),
      ));

  it('formats validation errors with a uniform payload', () =>
    request(httpServer)
      .post('/api/auth/register')
      .send({ email: 'invalid-email', name: 'A', password: '123' })
      .expect(400)
      .expect((response: Response) => {
        const body = response.body as unknown as {
          code: string;
          message: string;
          path: string;
          details: { message: unknown };
        };

        expect(body.code).toBe('VALIDATION_ERROR');
        expect(body.message).toBe('Validation failed');
        expect(body.path).toBe('/api/auth/register');
        expect(Array.isArray(body.details.message)).toBe(true);
      }));
});
