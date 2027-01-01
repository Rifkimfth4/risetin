import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { IChapterRepository } from '../../domain/repositories/chapter.repository.interface';
import type { Chapter } from '../../domain/entities/chapter.entity';

type ChapterStatus = 'DRAFT' | 'REVIEW' | 'FINAL';

@Injectable()
export class PrismaChapterRepository implements IChapterRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: { projectId: string; number: number; title: string; content?: string }): Promise<Chapter> {
    const wordCount = data.content ? data.content.trim().split(/\s+/).length : 0;
    const prismaChapter = await this.prisma.chapter.create({
      data: { ...data, wordCount },
    });
    return this.mapToDomain(prismaChapter);
  }

  async findByProjectId(projectId: string): Promise<Chapter[]> {
    const prismaChapters = await this.prisma.chapter.findMany({
      where: { projectId },
      orderBy: { number: 'asc' },
    });
    return prismaChapters.map(ch => this.mapToDomain(ch));
  }

  async findById(id: string): Promise<Chapter | null> {
    const prismaChapter = await this.prisma.chapter.findUnique({ where: { id } });
    if (!prismaChapter) return null;
    return this.mapToDomain(prismaChapter);
  }

  async update(id: string, data: Partial<Chapter>): Promise<Chapter> {
    const wordCount = data.content !== undefined 
      ? data.content.trim().split(/\s+/).length 
      : undefined;
    
    const prismaChapter = await this.prisma.chapter.update({
      where: { id },
      data: { ...data, wordCount },
    });
    return this.mapToDomain(prismaChapter);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.chapter.delete({ where: { id } });
  }

  async countByProjectId(projectId: string): Promise<number> {
    return this.prisma.chapter.count({ where: { projectId } });
  }

  // Helper function untuk mapping dari Prisma ke Domain
  private mapToDomain(prismaChapter: any): Chapter {
    return {
      id: prismaChapter.id,
      projectId: prismaChapter.projectId,
      number: prismaChapter.number,
      title: prismaChapter.title,
      content: prismaChapter.content,
      status: prismaChapter.status as ChapterStatus,
      wordCount: prismaChapter.wordCount,
      createdAt: prismaChapter.createdAt,
      updatedAt: prismaChapter.updatedAt,
    };
  }
}