import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IChapterRepository } from '../../domain/repositories/chapter.repository.interface';

@Injectable()
export class GetChaptersUseCase {
  constructor(
    @Inject('IChapterRepository')
    private chapterRepository: IChapterRepository,
  ) {}

  async execute(projectId: string) {
    return this.chapterRepository.findByProjectId(projectId);
  }
}