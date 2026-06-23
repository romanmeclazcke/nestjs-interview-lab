import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsModule } from './notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'sqlite',
        database: config.get<string>(
          'NOTIFICATIONS_DATABASE_PATH',
          'notifications-service.sqlite',
        ),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    NotificationsModule,
  ],
})
export class AppModule {}
