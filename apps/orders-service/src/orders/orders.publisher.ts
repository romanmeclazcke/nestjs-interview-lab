import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { MessageEnvelope } from '@app/contracts';
import { firstValueFrom } from 'rxjs';
import { OrdersRepository } from './orders.repository';

export const NOTIFICATIONS_SERVICE_CLIENT = 'NOTIFICATIONS_SERVICE_CLIENT';

@Injectable()
export class OrdersPublisher {
  private readonly logger = new Logger(OrdersPublisher.name);

  constructor(
    private readonly ordersRepository: OrdersRepository,
    @Inject(NOTIFICATIONS_SERVICE_CLIENT)
    private readonly notificationsClient: ClientProxy,
  ) {}

  async dispatchPendingMessages(limit = 20) {
    const messages = await this.ordersRepository.findPendingOutboxMessages(limit);
    let published = 0;
    let failed = 0;

    for (const message of messages) {
      try {
        await firstValueFrom(
          this.notificationsClient.emit(
            message.eventName,
            JSON.parse(message.payload) as MessageEnvelope<unknown>,
          ),
        );
        await this.ordersRepository.markOutboxMessagePublished(message.id);
        published += 1;
      } catch (error) {
        failed += 1;
        await this.ordersRepository.markOutboxMessageFailed(
          message.id,
          error instanceof Error ? error.message : 'Unknown publishing error',
        );
        this.logger.warn(
          `[correlationId=${message.correlationId}] Failed to publish ${message.eventName} outboxId=${message.id}`,
        );
      }
    }

    return { scanned: messages.length, published, failed };
  }
}
