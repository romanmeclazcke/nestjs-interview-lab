import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../../common/errors/domain.exception';
import { ErrorCode } from '../../common/errors/error-code.enum';

export class EmailAlreadyRegisteredException extends DomainException {
  constructor(email: string) {
    super(
      'Email already registered',
      ErrorCode.DUPLICATE_RESOURCE,
      HttpStatus.CONFLICT,
      { email },
    );
  }
}
