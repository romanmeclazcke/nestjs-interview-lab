import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'sqlite',
        database: config.get<string>(
          'ORDERS_DATABASE_PATH',
          'orders-service.sqlite',
        ),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    OrdersModule,
  ],
})
export class AppModule {}
