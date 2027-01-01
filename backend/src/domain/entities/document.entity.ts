export type DocumentStatus = 'UPLOADED' | 'PARSED' | 'REVISI_DONE';

export interface Document {
  id: string;
  projectId: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX';
  fileSize: number;
  extractedText: string;
  status: DocumentStatus;
  createdAt: Date;
  updatedAt: Date;
}