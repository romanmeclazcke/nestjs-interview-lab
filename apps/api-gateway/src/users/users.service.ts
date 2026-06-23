import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  create(email: string, name: string, passwordHash: string) {
    return this.usersRepository.create(email, name, passwordHash);
  }

  findByEmail(email: string, includePassword = false) {
    return this.usersRepository.findByEmail(email, includePassword);
  }
}
