import { AuthTokenResponseDto } from '../dto/auth-token-response.dto';

type AuthTokenPayload = {
  accessToken: string;
  tokenType: string;
};

export class AuthMapper {
  static toTokenResponseDto(payload: AuthTokenPayload): AuthTokenResponseDto {
    return {
      accessToken: payload.accessToken,
      tokenType: payload.tokenType,
    };
  }
}
