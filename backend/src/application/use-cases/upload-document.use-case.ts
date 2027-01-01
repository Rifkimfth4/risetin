import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import type { IDocumentRepository } from '../../domain/repositories/document.repository.interface';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { DocumentParserService } from '../../infrastructure/services/document-parser.service';
import * as path from 'path';

@Injectable()
export class UploadDocumentUseCase {
  constructor(
    @Inject('IDocumentRepository')
    private documentRepository: IDocumentRepository,
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
    private documentParserService: DocumentParserService,
  ) {}

  async execute(projectId: string, userId: string, file: Express.Multer.File) {
    const project = await this.projectRepository.findById(projectId);
    if (!project || project.userId !== userId) {
      throw new BadRequestException('Project tidak ditemukan atau tidak memiliki akses');
    }

    if (!file) {
      throw new BadRequestException('File tidak diterima');
    }

    const fileType = this.documentParserService.getFileType(file.originalname);

    // 1. Simpan record dulu (status UPLOADED)
    const document = await this.documentRepository.create({
      projectId,
      fileName: file.originalname,
      fileType,
      fileSize: file.size,
    });

    // 2. Parse isi file
    const filePath = path.join(process.cwd(), 'uploads', file.filename);
    const extractedText = await this.documentParserService.extractText(filePath, fileType);

    // 3. Update dengan teks hasil baca
    const updated = await this.documentRepository.updateExtractedText(
      document.id,
      extractedText,
      'PARSED',
    );

    return {
      ...updated,
      wordCount: extractedText.trim().split(/\s+/).length,
    };
  }
}