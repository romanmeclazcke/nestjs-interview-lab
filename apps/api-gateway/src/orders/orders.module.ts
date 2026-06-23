import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthModule } from '../auth/auth.module';
import { OrdersController } from './orders.controller';
import { ORDERS_SERVICE_CLIENT, OrdersService } from './orders.service';

@Module({
  imports: [
    AuthModule,
    ClientsModule.registerAsync([
      {
        name: ORDERS_SERVICE_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [config.get<string>('RMQ_URL', 'amqp://localhost:5672')],
            queue: config.get<string>('ORDERS_QUEUE', 'orders_queue'),
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
