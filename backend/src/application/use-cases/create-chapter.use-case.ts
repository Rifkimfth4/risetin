import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import type { IChapterRepository } from '../../domain/repositories/chapter.repository.interface';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { CreateChapterDto } from '../dto/chapter.dto';

@Injectable()
export class CreateChapterUseCase {
  constructor(
    @Inject('IChapterRepository')
    private chapterRepository: IChapterRepository,
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  async execute(projectId: string, userId: string, dto: CreateChapterDto) {
    const project = await this.projectRepository.findById(projectId);
    if (!project || project.userId !== userId) {
      throw new BadRequestException('Project tidak ditemukan');
    }

    const existingCount = await this.chapterRepository.countByProjectId(projectId);
    if (existingCount >= project.preferredChapters) {
      throw new BadRequestException(
        `Jumlah bab sudah mencapai batas (${project.preferredChapters} bab)`,
      );
    }

    return this.chapterRepository.create({
      projectId,
      number: dto.number,
      title: dto.title,
      content: dto.content || '',
    });
  }
}