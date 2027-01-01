import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IChapterRepository } from '../../domain/repositories/chapter.repository.interface';

@Injectable()
export class DeleteChapterUseCase {
  constructor(
    @Inject('IChapterRepository')
    private chapterRepository: IChapterRepository,
  ) {}

  async execute(chapterId: string) {
    const chapter = await this.chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new NotFoundException('Bab tidak ditemukan');
    }
    return this.chapterRepository.delete(chapterId);
  }
}