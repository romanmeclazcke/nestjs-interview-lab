import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { EmailAlreadyRegisteredException } from '../users/errors/email-already-registered.exception';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { InvalidCredentialsException } from './errors/invalid-credentials.exception';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (await this.usersService.findByEmail(dto.email)) {
      throw new EmailAlreadyRegisteredException(dto.email.toLowerCase());
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.create(
      dto.email.toLowerCase(),
      dto.name,
      passwordHash,
    );
    return this.issueToken(user.id, user.email);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(
      dto.email.toLowerCase(),
      true,
    );
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new InvalidCredentialsException();
    }
    return this.issueToken(user.id, user.email);
  }

  private issueToken(userId: number, email: string) {
    return {
      accessToken: this.jwtService.sign({ sub: userId, email }),
      tokenType: 'Bearer',
    };
  }
}
