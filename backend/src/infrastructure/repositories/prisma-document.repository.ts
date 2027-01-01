import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { IDocumentRepository } from '../../domain/repositories/document.repository.interface';
import type { Document } from '../../domain/entities/document.entity';

@Injectable()
export class PrismaDocumentRepository implements IDocumentRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    projectId: string;
    fileName: string;
    fileType: 'PDF' | 'DOCX';
    fileSize: number;
  }): Promise<Document> {
    const created = await this.prisma.document.create({ data });
    return this.mapToDomain(created);
  }

  async updateExtractedText(
    id: string,
    extractedText: string,
    status: 'PARSED',
  ): Promise<Document> {
    const updated = await this.prisma.document.update({
      where: { id },
      data: { extractedText, status },
    });
    return this.mapToDomain(updated);
  }

  async findByProjectId(projectId: string): Promise<Document[]> {
    const docs = await this.prisma.document.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
    return docs.map((d: any) => this.mapToDomain(d));
  }

  async findById(id: string): Promise<Document | null> {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc) return null;
    return this.mapToDomain(doc);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.document.delete({ where: { id } });
  }

  private mapToDomain(prismaDoc: any): Document {
    return {
      id: prismaDoc.id,
      projectId: prismaDoc.projectId,
      fileName: prismaDoc.fileName,
      fileType: prismaDoc.fileType,
      fileSize: prismaDoc.fileSize,
      extractedText: prismaDoc.extractedText,
      status: prismaDoc.status as 'UPLOADED' | 'PARSED' | 'REVISI_DONE',
      createdAt: prismaDoc.createdAt,
      updatedAt: prismaDoc.updatedAt,
    };
  }
}