import type { Project } from '../entities/project.entity';

export interface IProjectRepository {
  create(userId: string, data: any): Promise<Project>;
  findByUserId(userId: string): Promise<Project[]>;
  findById(id: string): Promise<Project | null>;
  update(id: string, data: Partial<Project>): Promise<Project>; // ← TAMBAHKAN
  delete(id: string, userId: string): Promise<void>;
}