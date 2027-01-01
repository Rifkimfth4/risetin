import { Injectable, Inject } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { CreateProjectDto } from '../dto/project.dto';

@Injectable()
export class CreateProjectUseCase {
  constructor(
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  async execute(userId: string, dto: CreateProjectDto) {
    return this.projectRepository.create(userId, {
      title: dto.title,
      description: dto.description,
      researchType: dto.researchType,
      preferredChapters: dto.preferredChapters || 5,
      fontSize: 12,
      fontFamily: 'Times New Roman',
      status: 'DISCOVER',
    });
  }
}