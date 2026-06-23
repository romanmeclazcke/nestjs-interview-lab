import { Controller, Logger } from '@nestjs/common';
import { Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { AuthorizePaymentCommand, BrokerPatterns } from '@app/contracts';
import { PaymentsService } from './payments.service';

type ManualAckChannel = {
  ack(message: unknown): void;
  nack(message: unknown, allUpTo?: boolean, requeue?: boolean): void;
};

@Controller()
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(private readonly paymentsService: PaymentsService) {}

  @MessagePattern(BrokerPatterns.AuthorizePayment)
  authorizePayment(
    @Payload() command: AuthorizePaymentCommand,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef() as unknown as ManualAckChannel;
    const message = context.getMessage() as unknown;

    try {
      const result = this.paymentsService.authorize(command);
      channel.ack(message);
      return result;
    } catch (error) {
      this.logger.error(
        `[correlationId=${command.correlationId}] Failed to authorize payment`,
        error instanceof Error ? error.stack : undefined,
      );
      channel.nack(message, false, false);
      throw error;
    }
  }
}
