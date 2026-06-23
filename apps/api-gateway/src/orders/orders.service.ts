import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import {
  BrokerPatterns,
  CreateOrderCommand,
  OrderResult,
} from '@app/contracts';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { CreateOrderDto } from './dto/create-order.dto';

export const ORDERS_SERVICE_CLIENT = 'ORDERS_SERVICE_CLIENT';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(ORDERS_SERVICE_CLIENT)
    private readonly ordersClient: ClientProxy,
  ) {}

  createOrder(
    user: JwtPayload,
    dto: CreateOrderDto,
    correlationId: string,
  ): Promise<OrderResult> {
    const command: CreateOrderCommand = {
      ownerUserId: user.sub,
      ownerEmail: user.email,
      reference: dto.reference,
      amountCents: dto.amountCents,
      correlationId,
    };

    return firstValueFrom(
      this.ordersClient
        .send<OrderResult, CreateOrderCommand>(BrokerPatterns.CreateOrder, command)
        .pipe(timeout(8000)),
    );
  }
}
