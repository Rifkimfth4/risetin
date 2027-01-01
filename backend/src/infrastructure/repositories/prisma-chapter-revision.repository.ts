import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { IChapterRevisionRepository } from '../../domain/repositories/chapter-revision.repository.interface';
import type { ChapterRevision } from '../../domain/entities/chapter-revision.entity';

@Injectable()
export class PrismaChapterRevisionRepository implements IChapterRevisionRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: { chapterId: string; content: string; wordCount: number; note?: string }): Promise<ChapterRevision> {
    const prismaRevision = await this.prisma.chapterRevision.create({ data });
    return this.mapToDomain(prismaRevision);
  }

  async findByChapterId(chapterId: string, limit = 10): Promise<ChapterRevision[]> {
    const prismaRevisions = await this.prisma.chapterRevision.findMany({
      where: { chapterId },
      orderBy: { savedAt: 'desc' },
      take: limit,
    });
    return prismaRevisions.map(rev => this.mapToDomain(rev));
  }

  async findById(id: string): Promise<ChapterRevision | null> {
    const prismaRevision = await this.prisma.chapterRevision.findUnique({ where: { id } });
    if (!prismaRevision) return null;
    return this.mapToDomain(prismaRevision);
  }

  // Helper function untuk mapping dari Prisma ke Domain
  private mapToDomain(prismaRevision: any): ChapterRevision {
    return {
      id: prismaRevision.id,
      chapterId: prismaRevision.chapterId,
      content: prismaRevision.content,
      wordCount: prismaRevision.wordCount,
      savedAt: prismaRevision.savedAt,
      note: prismaRevision.note ?? undefined,
    };
  }
}