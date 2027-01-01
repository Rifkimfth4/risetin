import type { Chapter } from '../entities/chapter.entity';

export interface IChapterRepository {
  create(data: {
    projectId: string;
    number: number;
    title: string;
    content?: string;
  }): Promise<Chapter>;
  
  findByProjectId(projectId: string): Promise<Chapter[]>;
  
  findById(id: string): Promise<Chapter | null>;
  
  update(id: string, data: Partial<Chapter>): Promise<Chapter>;
  
  delete(id: string): Promise<void>;
  
  countByProjectId(projectId: string): Promise<number>;
}