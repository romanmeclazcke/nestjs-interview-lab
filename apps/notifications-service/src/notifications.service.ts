import { Injectable, Logger } from '@nestjs/common';
import {
  MessageEnvelope,
  OrderCreatedEvent,
  PaymentResultEvent,
} from '@app/contracts';
import { NotificationsRepository } from './notifications.repository';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  async handleOrderCreated(envelope: MessageEnvelope<OrderCreatedEvent>) {
    return this.recordNotification(envelope, {
      orderId: envelope.payload.orderId,
      recipientEmail: envelope.payload.ownerEmail,
      logMessage: `Order received: ${envelope.payload.orderId}`,
    });
  }

  async handlePaymentApproved(envelope: MessageEnvelope<PaymentResultEvent>) {
    return this.recordNotification(envelope, {
      orderId: envelope.payload.orderId,
      recipientEmail: envelope.payload.ownerEmail,
      logMessage: `Payment approved for order ${envelope.payload.orderId}`,
    });
  }

  async handlePaymentRejected(envelope: MessageEnvelope<PaymentResultEvent>) {
    return this.recordNotification(envelope, {
      orderId: envelope.payload.orderId,
      recipientEmail: envelope.payload.ownerEmail,
      logMessage: `Payment rejected for order ${envelope.payload.orderId}`,
    });
  }

  private async recordNotification(
    envelope: MessageEnvelope<OrderCreatedEvent | PaymentResultEvent>,
    input: {
      orderId: string;
      recipientEmail: string;
      logMessage: string;
    },
  ) {
    const existingMessage = await this.notificationsRepository.findProcessedMessage(
      envelope.messageId,
    );

    if (existingMessage) {
      this.logger.warn(
        `[correlationId=${envelope.correlationId}] Duplicate message ignored: ${envelope.messageId}`,
      );
      return { status: 'duplicate', messageId: envelope.messageId };
    }

    const receipt =
      await this.notificationsRepository.recordNotificationAndProcessedMessage({
        orderId: input.orderId,
        recipientEmail: input.recipientEmail,
        sourceMessageId: envelope.messageId,
        correlationId: envelope.correlationId,
        eventName: envelope.eventName,
      });

    this.logger.log(
      `[correlationId=${envelope.correlationId}] ${input.logMessage}`,
    );

    return {
      status: 'processed',
      receiptId: receipt.id,
      messageId: envelope.messageId,
    };
  }
}
