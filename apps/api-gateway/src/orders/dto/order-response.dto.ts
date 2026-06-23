import { ApiProperty } from '@nestjs/swagger';

export class OrderResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ownerUserId: number;

  @ApiProperty()
  ownerEmail: string;

  @ApiProperty()
  reference: string;

  @ApiProperty()
  amountCents: number;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: string;
}
