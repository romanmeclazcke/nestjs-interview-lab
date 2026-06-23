import { Test } from '@nestjs/testing';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const usersRepository = {
    create: jest.fn(),
    findByEmail: jest.fn(),
  };
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: usersRepository },
      ],
    }).compile();
    service = module.get(UsersService);
  });

  it('creates a gateway user for JWT authentication', () => {
    service.create('ana@example.com', 'Ana', 'hash');

    expect(usersRepository.create).toHaveBeenCalledWith(
      'ana@example.com',
      'Ana',
      'hash',
    );
  });

  it('finds users by email for login/register checks', () => {
    service.findByEmail('ana@example.com', true);

    expect(usersRepository.findByEmail).toHaveBeenCalledWith(
      'ana@example.com',
      true,
    );
  });
});
