import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationReceipt } from './notification-receipt.entity';
import { ProcessedMessage } from './processed-message.entity';

@Injectable()
export class NotificationsRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(NotificationReceipt)
    private readonly notificationReceiptsRepository: Repository<NotificationReceipt>,
    @InjectRepository(ProcessedMessage)
    private readonly processedMessagesRepository: Repository<ProcessedMessage>,
  ) {}

  findProcessedMessage(messageId: string) {
    return this.processedMessagesRepository.findOneBy({ messageId });
  }

  async recordNotificationAndProcessedMessage(input: {
    orderId: string;
    recipientEmail: string;
    sourceMessageId: string;
    correlationId: string;
    eventName: string;
  }) {
    return this.dataSource.transaction(async (manager) => {
      const receipt = await this.saveNotificationReceipt(manager, input);
      await this.saveProcessedMessage(manager, input);
      return receipt;
    });
  }

  private saveNotificationReceipt(
    manager: EntityManager,
    input: {
      orderId: string;
      recipientEmail: string;
      sourceMessageId: string;
      correlationId: string;
    },
  ) {
    return manager.save(
      NotificationReceipt,
      manager.create(NotificationReceipt, input),
    );
  }

  private saveProcessedMessage(
    manager: EntityManager,
    input: {
      sourceMessageId: string;
      correlationId: string;
      eventName: string;
    },
  ) {
    return manager.save(
      ProcessedMessage,
      manager.create(ProcessedMessage, {
        messageId: input.sourceMessageId,
        correlationId: input.correlationId,
        eventName: input.eventName,
      }),
    );
  }
}
