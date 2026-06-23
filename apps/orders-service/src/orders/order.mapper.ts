import { OrderResult } from '@app/contracts';
import { Order } from './order.entity';

export class OrderMapper {
  static toResult(order: Order): OrderResult {
    return {
      id: order.id,
      ownerUserId: order.ownerUserId,
      ownerEmail: order.ownerEmail,
      reference: order.reference,
      amountCents: order.amountCents,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
    };
  }
}
