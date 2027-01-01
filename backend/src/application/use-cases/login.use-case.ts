import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
interface LoginDto {
  email: string;
  password: string;
}

interface LoginUser {
  id: string;
  name: string;
  email: string;
  role: string;
  password: string;
}

interface IUserRepository {
  findByEmail(email: string): Promise<LoginUser | null>;
}

declare const require: (id: string) => {
  compare(plainText: string, hash: string): Promise<boolean>;
};
const bcrypt = require('bcrypt');

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject('IUserRepository')
    private userRepository: IUserRepository,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async execute(dto: LoginDto) {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRATION') || '7d') as JwtSignOptions['expiresIn'],
    });

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}