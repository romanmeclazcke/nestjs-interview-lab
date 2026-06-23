import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import {
  AuthorizePaymentCommand,
  BrokerPatterns,
  CreateOrderCommand,
  MessageEnvelope,
  OrderResult,
  PaymentResultEvent,
} from '@app/contracts';
import { OrderStatus } from './order-status.enum';
import { OrderMapper } from './order.mapper';
import { OrdersPublisher } from './orders.publisher';
import { OrdersRepository } from './orders.repository';

export const PAYMENTS_SERVICE_CLIENT = 'PAYMENTS_SERVICE_CLIENT';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly ordersPublisher: OrdersPublisher,
    @Inject(PAYMENTS_SERVICE_CLIENT)
    private readonly paymentsClient: ClientProxy,
  ) {}

  async createOrder(command: CreateOrderCommand): Promise<OrderResult> {
    const order = await this.ordersRepository.createOrderWithOutbox(
      {
        ownerUserId: command.ownerUserId,
        ownerEmail: command.ownerEmail,
        reference: command.reference,
        amountCents: command.amountCents,
        status: OrderStatus.PAYMENT_PENDING,
      },
      (createdOrder) =>
        this.buildOutboxMessage(
          createdOrder.id,
          BrokerPatterns.OrderCreated,
          command.correlationId,
          {
            orderId: createdOrder.id,
            ownerUserId: createdOrder.ownerUserId,
            ownerEmail: createdOrder.ownerEmail,
            reference: createdOrder.reference,
            amountCents: createdOrder.amountCents,
            status: createdOrder.status,
          },
        ),
    );

    await this.ordersPublisher.dispatchPendingMessages();

    const payment = await this.authorizePayment({
      orderId: order.id,
      ownerEmail: order.ownerEmail,
      reference: order.reference,
      amountCents: order.amountCents,
      correlationId: command.correlationId,
    });

    const nextStatus =
      payment.status === 'approved'
        ? OrderStatus.PAYMENT_APPROVED
        : OrderStatus.PAYMENT_REJECTED;
    const eventName =
      payment.status === 'approved'
        ? BrokerPatterns.PaymentApproved
        : BrokerPatterns.PaymentRejected;

    const updatedOrder = await this.ordersRepository.updateOrderStatusWithOutbox(
      order.id,
      nextStatus,
      () =>
        this.buildOutboxMessage(
          order.id,
          eventName,
          command.correlationId,
          payment,
        ),
    );

    await this.ordersPublisher.dispatchPendingMessages();

    this.logger.log(
      `[correlationId=${command.correlationId}] Order ${updatedOrder.id} finished with status=${updatedOrder.status}`,
    );

    return OrderMapper.toResult(updatedOrder);
  }

  dispatchPendingMessages() {
    return this.ordersPublisher.dispatchPendingMessages();
  }

  private async authorizePayment(
    command: AuthorizePaymentCommand,
  ): Promise<PaymentResultEvent> {
    return firstValueFrom(
      this.paymentsClient
        .send<PaymentResultEvent, AuthorizePaymentCommand>(
          BrokerPatterns.AuthorizePayment,
          command,
        )
        .pipe(timeout(5000)),
    );
  }

  private buildOutboxMessage<TPayload>(
    aggregateId: string,
    eventName: string,
    correlationId: string,
    payload: TPayload,
  ) {
    return {
      aggregateType: 'order',
      aggregateId,
      eventName,
      correlationId,
      payload: JSON.stringify(
        this.createEnvelope(eventName, correlationId, payload),
      ),
    };
  }

  private createEnvelope<TPayload>(
    eventName: string,
    correlationId: string,
    payload: TPayload,
  ): MessageEnvelope<TPayload> {
    return {
      messageId: randomUUID(),
      correlationId,
      eventName,
      version: 1,
      occurredAt: new Date().toISOString(),
      payload,
    };
  }
}
