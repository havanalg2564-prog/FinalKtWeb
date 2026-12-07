import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from './role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.usersRepository.findOneBy({ email });
  }

  findOne(id: number) {
    return this.usersRepository.findOneBy({ id });
  }

  create(userData: {
    email: string;
    password: string;
    name: string;
    role?: Role;
  }) {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }
}