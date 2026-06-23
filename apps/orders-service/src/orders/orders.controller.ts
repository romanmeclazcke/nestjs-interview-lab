import { Controller, Logger } from '@nestjs/common';
import { Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { BrokerPatterns, CreateOrderCommand } from '@app/contracts';
import { OrdersService } from './orders.service';

type ManualAckChannel = {
  ack(message: unknown): void;
  nack(message: unknown, allUpTo?: boolean, requeue?: boolean): void;
};

@Controller()
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @MessagePattern(BrokerPatterns.CreateOrder)
  async createOrder(
    @Payload() command: CreateOrderCommand,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef() as unknown as ManualAckChannel;
    const message = context.getMessage() as unknown;

    try {
      const result = await this.ordersService.createOrder(command);
      channel.ack(message);
      return result;
    } catch (error) {
      this.logger.error(
        `[correlationId=${command.correlationId}] Failed to create order`,
        error instanceof Error ? error.stack : undefined,
      );
      channel.nack(message, false, false);
      throw error;
    }
  }

  @MessagePattern('orders.outbox.dispatch')
  dispatchPendingMessages(@Ctx() context: RmqContext) {
    const channel = context.getChannelRef() as unknown as ManualAckChannel;
    const message = context.getMessage() as unknown;

    channel.ack(message);
    return this.ordersService.dispatchPendingMessages();
  }
}
