import { Test } from '@nestjs/testing';
import { NotificationsRepository } from '../src/notifications.repository';
import { NotificationsService } from '../src/notifications.service';

describe('NotificationsService', () => {
  const repository = {
    findProcessedMessage: jest.fn(),
    recordNotificationAndProcessedMessage: jest.fn(),
  };
  let service: NotificationsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: NotificationsRepository, useValue: repository },
      ],
    }).compile();

    service = module.get(NotificationsService);
  });

  it('ignores duplicate messages by messageId', async () => {
    repository.findProcessedMessage.mockResolvedValue({ id: 'already-processed' });

    const result = await service.handleOrderCreated({
      messageId: 'msg-1',
      correlationId: 'corr-1',
      eventName: 'order.created',
      version: 1,
      occurredAt: new Date().toISOString(),
      payload: {
        orderId: 'order-1',
        ownerUserId: 7,
        ownerEmail: 'ana@example.com',
        reference: 'REF-001',
        amountCents: 4900,
        status: 'notification_pending',
      },
    });

    expect(result).toEqual({ status: 'duplicate', messageId: 'msg-1' });
    expect(repository.recordNotificationAndProcessedMessage).not.toHaveBeenCalled();
  });
});
