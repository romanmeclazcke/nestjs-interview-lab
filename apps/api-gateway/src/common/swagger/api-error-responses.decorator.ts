import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../dto/api-error-response.dto';

type ApiErrorResponsesOptions = {
  badRequest?: string;
  unauthorized?: string;
  forbidden?: string;
  notFound?: string;
  conflict?: string;
  internalServerError?: string;
};

export function ApiErrorResponses(options: ApiErrorResponsesOptions = {}) {
  const decorators = [ApiExtraModels(ApiErrorResponseDto)];

  if (options.badRequest) {
    decorators.push(
      ApiBadRequestResponse({
        description: options.badRequest,
        type: ApiErrorResponseDto,
      }),
    );
  }

  if (options.unauthorized) {
    decorators.push(
      ApiUnauthorizedResponse({
        description: options.unauthorized,
        type: ApiErrorResponseDto,
      }),
    );
  }

  if (options.forbidden) {
    decorators.push(
      ApiForbiddenResponse({
        description: options.forbidden,
        type: ApiErrorResponseDto,
      }),
    );
  }

  if (options.notFound) {
    decorators.push(
      ApiNotFoundResponse({
        description: options.notFound,
        type: ApiErrorResponseDto,
      }),
    );
  }

  if (options.conflict) {
    decorators.push(
      ApiConflictResponse({
        description: options.conflict,
        type: ApiErrorResponseDto,
      }),
    );
  }

  decorators.push(
    ApiInternalServerErrorResponse({
      description:
        options.internalServerError ?? 'Unexpected internal server error.',
      type: ApiErrorResponseDto,
    }),
  );

  return applyDecorators(...decorators);
}
