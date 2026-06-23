export interface AuthorizePaymentCommand {
  orderId: string;
  amountCents: number;
  reference: string;
  ownerEmail: string;
  correlationId: string;
}
