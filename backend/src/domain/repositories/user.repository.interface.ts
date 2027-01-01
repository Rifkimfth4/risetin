import type { User } from '../entities/user.entity';

export interface IUserRepository {
  create(data: { name: string; email: string; password: string; role: string }): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
}