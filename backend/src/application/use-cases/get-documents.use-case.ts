import { Injectable, Inject } from '@nestjs/common';
import type { IDocumentRepository } from '../../domain/repositories/document.repository.interface';

@Injectable()
export class GetDocumentsUseCase {
  constructor(
    @Inject('IDocumentRepository')
    private documentRepository: IDocumentRepository,
  ) {}

  async execute(projectId: string) {
    const docs = await this.documentRepository.findByProjectId(projectId);
    return docs.map((d) => ({
      ...d,
      wordCount: d.extractedText.trim().split(/\s+/).length,
    }));
  }
}