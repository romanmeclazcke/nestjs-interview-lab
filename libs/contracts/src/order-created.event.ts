export interface OrderCreatedEvent {
  orderId: string;
  ownerUserId: number;
  ownerEmail: string;
  reference: string;
  amountCents: number;
  status: string;
}
