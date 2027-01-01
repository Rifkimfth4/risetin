import { Injectable, Inject } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';

@Injectable()
export class GetProjectsUseCase {
  constructor(
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  async execute(userId: string) {
    return this.projectRepository.findByUserId(userId);
  }
}