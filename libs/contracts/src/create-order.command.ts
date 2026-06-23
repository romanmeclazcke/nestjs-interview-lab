export interface CreateOrderCommand {
  ownerUserId: number;
  ownerEmail: string;
  reference: string;
  amountCents: number;
  correlationId: string;
}
