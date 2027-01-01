import { Injectable, Inject } from '@nestjs/common';
import type { IChapterRevisionRepository } from '../../domain/repositories/chapter-revision.repository.interface';

@Injectable()
export class GetChapterRevisionsUseCase {
  constructor(
    @Inject('IChapterRevisionRepository')
    private revisionRepository: IChapterRevisionRepository,
  ) {}

  async execute(chapterId: string) {
    return this.revisionRepository.findByChapterId(chapterId, 10); // Ambil 10 revisi terakhir
  }
}