import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IChapterRepository } from '../../domain/repositories/chapter.repository.interface';
import type { IChapterRevisionRepository } from '../../domain/repositories/chapter-revision.repository.interface';
import { UpdateChapterDto } from '../dto/chapter.dto';

@Injectable()
export class UpdateChapterUseCase {
  constructor(
    @Inject('IChapterRepository')
    private chapterRepository: IChapterRepository,
    @Inject('IChapterRevisionRepository')
    private revisionRepository: IChapterRevisionRepository,
  ) {}

  async execute(chapterId: string, dto: UpdateChapterDto, note?: string) {
    const chapter = await this.chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new NotFoundException('Bab tidak ditemukan');
    }

    // 1. SIMPAN REVISI JIKA KONTEN BERUBAH
    if (dto.content !== undefined && dto.content !== chapter.content) {
      const wordCount = dto.content.trim().split(/\s+/).length;
      await this.revisionRepository.create({
        chapterId,
        content: chapter.content, // Simpan konten LAMA
        wordCount: chapter.wordCount,
        note: note || 'Revisi manual',
      });
    }

    // 2. UPDATE DENGAN KONTEN BARU
    return this.chapterRepository.update(chapterId, dto);
  }
}