import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user && await bcrypt.compare(pass, user.passwordHash)) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: User) {
    const payload = { username: user.username, sub: user.id, role: user.role };
    const { passwordHash, ...result } = user;
    return {
      access_token: this.jwtService.sign(payload),
      user: result,
    };
  }

  async register(username: string, pass: string, phone: string) {
    const existing = await this.usersService.findOne(username);
    if (existing) {
       throw new BadRequestException('User already exists');
    }
    const passwordHash = await bcrypt.hash(pass, 10);
    const newUser = await this.usersService.create({ username, passwordHash, phone });
    const { passwordHash: _, ...result } = newUser;
    return result;
  }
}
