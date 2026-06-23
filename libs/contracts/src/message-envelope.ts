export interface MessageEnvelope<TPayload> {
  messageId: string;
  correlationId: string;
  eventName: string;
  version: number;
  occurredAt: string;
  payload: TPayload;
}
