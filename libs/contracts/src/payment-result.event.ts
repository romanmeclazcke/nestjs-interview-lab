export interface PaymentResultEvent {
  orderId: string;
  ownerEmail: string;
  amountCents: number;
  reference: string;
  paymentId?: string;
  reason?: string;
  status: 'approved' | 'rejected';
}
