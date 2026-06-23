import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { Order } from './order.entity';
import { OrderStatus } from './order-status.enum';
import { OutboxMessage } from './outbox-message.entity';
import { OutboxMessageStatus } from './outbox-message-status.enum';

@Injectable()
export class OrdersRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(OutboxMessage)
    private readonly outboxRepository: Repository<OutboxMessage>,
  ) {}

  async createOrderWithOutbox(
    order: Partial<Order>,
    buildOutboxMessage: (createdOrder: Order) => Partial<OutboxMessage>,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const createdOrder = await manager.save(Order, manager.create(Order, order));
      await manager.save(
        OutboxMessage,
        manager.create(OutboxMessage, buildOutboxMessage(createdOrder)),
      );
      return createdOrder;
    });
  }

  async updateOrderStatusWithOutbox(
    orderId: string,
    status: OrderStatus,
    buildOutboxMessage: (updatedOrder: Order) => Partial<OutboxMessage>,
  ) {
    return this.dataSource.transaction(async (manager) => {
      await manager.update(Order, orderId, { status });
      const updatedOrder = await manager.findOneByOrFail(Order, { id: orderId });
      await this.saveOutboxMessage(manager, buildOutboxMessage(updatedOrder));
      return updatedOrder;
    });
  }

  findPendingOutboxMessages(limit = 20) {
    return this.outboxRepository.find({
      where: { status: In([OutboxMessageStatus.PENDING, OutboxMessageStatus.FAILED]) },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  markOutboxMessagePublished(messageId: string) {
    return this.outboxRepository.update(messageId, {
      status: OutboxMessageStatus.PUBLISHED,
      publishedAt: new Date().toISOString(),
      lastError: undefined,
    });
  }

  async markOutboxMessageFailed(messageId: string, error: string) {
    const message = await this.outboxRepository.findOneByOrFail({ id: messageId });

    return this.outboxRepository.update(messageId, {
      status: OutboxMessageStatus.FAILED,
      attempts: message.attempts + 1,
      lastError: error,
    });
  }

  private saveOutboxMessage(
    manager: EntityManager,
    outboxMessage: Partial<OutboxMessage>,
  ) {
    return manager.save(
      OutboxMessage,
      manager.create(OutboxMessage, outboxMessage),
    );
  }
}
