import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RMQ_URL ?? 'amqp://localhost:5672'],
        queue: process.env.NOTIFICATIONS_QUEUE ?? 'notifications_queue',
        queueOptions: { durable: true },
        noAck: false,
      },
    },
  );

  await app.listen();
}

bootstrap();
