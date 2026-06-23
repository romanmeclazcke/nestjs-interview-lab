import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  code: string;

  @ApiProperty({ example: 'Validation failed' })
  message: string;

  @ApiProperty({ example: '/api/auth/register' })
  path: string;

  @ApiProperty({ example: '2026-06-20T12:00:00.000Z' })
  timestamp: string;

  @ApiPropertyOptional({
    example: {
      message: ['email must be an email'],
      error: 'Bad Request',
    },
  })
  details?: unknown;
}
