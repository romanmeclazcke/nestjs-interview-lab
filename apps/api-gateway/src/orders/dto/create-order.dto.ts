import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, MaxLength, Min } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({ example: 'PRO-PLAN-2026-001' })
  @IsString()
  @MaxLength(120)
  reference: string;

  @ApiProperty({ example: 4900 })
  @IsInt()
  @Min(1)
  amountCents: number;
}
