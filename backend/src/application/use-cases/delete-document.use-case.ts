import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IDocumentRepository } from '../../domain/repositories/document.repository.interface';

@Injectable()
export class DeleteDocumentUseCase {
  constructor(
    @Inject('IDocumentRepository')
    private documentRepository: IDocumentRepository,
  ) {}

  async execute(id: string) {
    const doc = await this.documentRepository.findById(id);
    if (!doc) throw new NotFoundException('Dokumen tidak ditemukan');
    return this.documentRepository.delete(id);
  }
}