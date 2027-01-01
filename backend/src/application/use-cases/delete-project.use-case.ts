import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';

@Injectable()
export class DeleteProjectUseCase {
  constructor(
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  async execute(id: string, userId: string) {
    const project = await this.projectRepository.findById(id);
    if (!project || project.userId !== userId) {
      throw new NotFoundException('Project tidak ditemukan atau tidak memiliki akses');
    }
    return this.projectRepository.delete(id, userId);
  }
}