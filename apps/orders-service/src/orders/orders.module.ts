import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './order.entity';
import { OrdersController } from './orders.controller';
import { OrdersPublisher, NOTIFICATIONS_SERVICE_CLIENT } from './orders.publisher';
import { OrdersRepository } from './orders.repository';
import { OrdersService, PAYMENTS_SERVICE_CLIENT } from './orders.service';
import { OutboxMessage } from './outbox-message.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OutboxMessage]),
    ClientsModule.registerAsync([
      {
        name: PAYMENTS_SERVICE_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [config.get<string>('RMQ_URL', 'amqp://localhost:5672')],
            queue: config.get<string>('PAYMENTS_QUEUE', 'payments_queue'),
            queueOptions: { durable: true },
          },
        }),
      },
      {
        name: NOTIFICATIONS_SERVICE_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [config.get<string>('RMQ_URL', 'amqp://localhost:5672')],
            queue: config.get<string>('NOTIFICATIONS_QUEUE', 'notifications_queue'),
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository, OrdersPublisher],
})
export class OrdersModule {}
