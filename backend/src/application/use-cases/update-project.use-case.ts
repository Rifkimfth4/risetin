import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';

@Injectable()
export class UpdateProjectUseCase {
  constructor(
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  async execute(id: string, userId: string, data: any) {
    const project = await this.projectRepository.findById(id);
    if (!project || project.userId !== userId) {
      throw new NotFoundException('Project tidak ditemukan atau tidak memiliki akses');
    }
    return this.projectRepository.update(id, data);
  }
}