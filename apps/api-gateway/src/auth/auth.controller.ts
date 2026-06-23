import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponses } from '../common/swagger/api-error-responses.decorator';
import { AuthService } from './auth.service';
import { AuthMapper } from './mappers/auth.mapper';
import { AuthTokenResponseDto } from './dto/auth-token-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user and return a JWT token' })
  @ApiOkResponse({ type: AuthTokenResponseDto })
  @ApiErrorResponses({
    badRequest: 'The request body failed validation.',
    conflict: 'The email is already registered.',
  })
  async register(@Body() dto: RegisterDto): Promise<AuthTokenResponseDto> {
    const authToken = await this.authService.register(dto);
    return AuthMapper.toTokenResponseDto(authToken);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate a user and return a JWT token' })
  @ApiOkResponse({ type: AuthTokenResponseDto })
  @ApiErrorResponses({
    badRequest: 'The request body failed validation.',
    unauthorized: 'The credentials are invalid.',
  })
  async login(@Body() dto: LoginDto): Promise<AuthTokenResponseDto> {
    const authToken = await this.authService.login(dto);
    return AuthMapper.toTokenResponseDto(authToken);
  }
}
