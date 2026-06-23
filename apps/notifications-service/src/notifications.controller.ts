import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  BrokerPatterns,
  MessageEnvelope,
  OrderCreatedEvent,
  PaymentResultEvent,
} from '@app/contracts';
import { NotificationsService } from './notifications.service';

type ManualAckChannel = {
  ack(message: unknown): void;
  nack(message: unknown, allUpTo?: boolean, requeue?: boolean): void;
};

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(BrokerPatterns.OrderCreated)
  async onOrderCreated(
    @Payload() envelope: MessageEnvelope<OrderCreatedEvent>,
    @Ctx() context: RmqContext,
  ) {
    return this.processEvent(envelope, context, () =>
      this.notificationsService.handleOrderCreated(envelope),
    );
  }

  @EventPattern(BrokerPatterns.PaymentApproved)
  async onPaymentApproved(
    @Payload() envelope: MessageEnvelope<PaymentResultEvent>,
    @Ctx() context: RmqContext,
  ) {
    return this.processEvent(envelope, context, () =>
      this.notificationsService.handlePaymentApproved(envelope),
    );
  }

  @EventPattern(BrokerPatterns.PaymentRejected)
  async onPaymentRejected(
    @Payload() envelope: MessageEnvelope<PaymentResultEvent>,
    @Ctx() context: RmqContext,
  ) {
    return this.processEvent(envelope, context, () =>
      this.notificationsService.handlePaymentRejected(envelope),
    );
  }

  private async processEvent<TPayload>(
    envelope: MessageEnvelope<TPayload>,
    context: RmqContext,
    handler: () => Promise<unknown>,
  ) {
    const channel = context.getChannelRef() as unknown as ManualAckChannel;
    const originalMessage = context.getMessage() as unknown;

    try {
      const result = await handler();
      channel.ack(originalMessage);
      return result;
    } catch (error) {
      this.logger.error(
        `[correlationId=${envelope.correlationId}] Failed to process ${envelope.eventName}`,
        error instanceof Error ? error.stack : undefined,
      );
      channel.nack(originalMessage, false, false);
      throw error;
    }
  }
}
