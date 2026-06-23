import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import {
  AuthorizePaymentCommand,
  PaymentResultEvent,
} from '@app/contracts';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  authorize(command: AuthorizePaymentCommand): PaymentResultEvent {
    const approved = this.shouldApprove(command);

    this.logger.log(
      `[correlationId=${command.correlationId}] Payment ${approved ? 'approved' : 'rejected'} for order ${command.orderId}`,
    );

    if (!approved) {
      return {
        orderId: command.orderId,
        ownerEmail: command.ownerEmail,
        amountCents: command.amountCents,
        reference: command.reference,
        status: 'rejected',
        reason: 'Simulated risk rule: references ending with REJECT are declined.',
      };
    }

    return {
      orderId: command.orderId,
      ownerEmail: command.ownerEmail,
      amountCents: command.amountCents,
      reference: command.reference,
      paymentId: `pay_${randomUUID()}`,
      status: 'approved',
    };
  }

  private shouldApprove(command: AuthorizePaymentCommand) {
    return (
      command.amountCents > 0 &&
      !command.reference.toUpperCase().endsWith('REJECT')
    );
  }
}
