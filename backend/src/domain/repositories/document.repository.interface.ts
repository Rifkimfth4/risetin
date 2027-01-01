import type { Document } from '../entities/document.entity';

export interface IDocumentRepository {
  create(data: {
    projectId: string;
    fileName: string;
    fileType: 'PDF' | 'DOCX';
    fileSize: number;
  }): Promise<Document>;

  updateExtractedText(
    id: string,
    extractedText: string,
    status: 'PARSED',
  ): Promise<Document>;

  findByProjectId(projectId: string): Promise<Document[]>;

  findById(id: string): Promise<Document | null>;

  delete(id: string): Promise<void>;
}