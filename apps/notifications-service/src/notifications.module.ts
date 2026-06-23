import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationReceipt } from './notification-receipt.entity';
import { NotificationsController } from './notifications.controller';
import { NotificationsRepository } from './notifications.repository';
import { NotificationsService } from './notifications.service';
import { ProcessedMessage } from './processed-message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationReceipt, ProcessedMessage])],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationsRepository],
})
export class NotificationsModule {}
