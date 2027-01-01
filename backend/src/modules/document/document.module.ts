import { Module } from '@nestjs/common';
import { DocumentController } from '../../presentation/controllers/document.controller';
import { UploadDocumentUseCase } from '../../application/use-cases/upload-document.use-case';
import { GetDocumentsUseCase } from '../../application/use-cases/get-documents.use-case';
import { DeleteDocumentUseCase } from '../../application/use-cases/delete-document.use-case';
import { PrismaDocumentRepository } from '../../infrastructure/repositories/prisma-document.repository';
import { DocumentParserService } from '../../infrastructure/services/document-parser.service';
import { PrismaModule } from '../../infrastructure/database/prisma.module';
import { ProjectModule } from '../project/project.module';

@Module({
  imports: [PrismaModule, ProjectModule],
  controllers: [DocumentController],
  providers: [
    UploadDocumentUseCase,
    GetDocumentsUseCase,
    DeleteDocumentUseCase,
    PrismaDocumentRepository,
    DocumentParserService,
    { provide: 'IDocumentRepository', useExisting: PrismaDocumentRepository },
  ],
  exports: [UploadDocumentUseCase, GetDocumentsUseCase, DeleteDocumentUseCase],
})
export class DocumentModule {}