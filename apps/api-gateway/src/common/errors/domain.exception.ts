import { HttpStatus } from '@nestjs/common';

export class DomainException extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: HttpStatus,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}
