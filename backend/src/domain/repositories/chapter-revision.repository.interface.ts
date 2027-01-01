import type { ChapterRevision } from '../entities/chapter-revision.entity';

export interface IChapterRevisionRepository {
  create(data: { chapterId: string; content: string; wordCount: number; note?: string }): Promise<ChapterRevision>;
  findByChapterId(chapterId: string, limit?: number): Promise<ChapterRevision[]>;
  findById(id: string): Promise<ChapterRevision | null>;
}