export const BrokerPatterns = {
  CreateOrder: 'orders.create',
  AuthorizePayment: 'payments.authorize',
  OrderCreated: 'order.created',
  PaymentApproved: 'payment.approved',
  PaymentRejected: 'payment.rejected',
} as const;

export type BrokerPattern = (typeof BrokerPatterns)[keyof typeof BrokerPatterns];
