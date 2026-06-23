import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiErrorResponses } from '../common/swagger/api-error-responses.decorator';
import { CorrelationId } from '../common/decorators/correlation-id.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create an order through the orders microservice',
    description:
      'HTTP gateway -> orders-service RPC -> payments-service RPC -> notification events.',
  })
  @ApiCreatedResponse({ type: OrderResponseDto })
  @ApiErrorResponses({
    badRequest: 'The request body failed validation.',
    unauthorized: 'A valid JWT token is required.',
  })
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateOrderDto,
    @CorrelationId() correlationId: string,
  ): Promise<OrderResponseDto> {
    return this.ordersService.createOrder(user, dto, correlationId);
  }
}
