export interface OrderResult {
  id: string;
  ownerUserId: number;
  ownerEmail: string;
  reference: string;
  amountCents: number;
  status: string;
  createdAt: string;
}
