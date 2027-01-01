import {
  Controller, Get, Post, Delete, Param, Request, UseGuards,
  UseInterceptors, UploadedFile, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { UploadDocumentUseCase } from '../../application/use-cases/upload-document.use-case';
import { GetDocumentsUseCase } from '../../application/use-cases/get-documents.use-case';
import { DeleteDocumentUseCase } from '../../application/use-cases/delete-document.use-case';
import * as fs from 'fs';

const storage = diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    cb(null, uniqueName);
  },
});

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/documents')
export class DocumentController {
  constructor(
    private uploadDocumentUseCase: UploadDocumentUseCase,
    private getDocumentsUseCase: GetDocumentsUseCase,
    private deleteDocumentUseCase: DeleteDocumentUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload PDF/DOCX for AI reading' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      fileFilter: (req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        if (ext !== '.pdf' && ext !== '.docx') {
          return cb(new Error('Hanya PDF dan DOCX yang didukung'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    }),
  )
  async upload(
    @Param('projectId') projectId: string,
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const result = await this.uploadDocumentUseCase.execute(projectId, req.user.id, file);
    return { success: true, data: result };
  }

  @Get()
  @ApiOperation({ summary: 'Get all uploaded documents' })
  async findAll(@Param('projectId') projectId: string) {
    const result = await this.getDocumentsUseCase.execute(projectId);
    return { success: true, data: result };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete document' })
  async delete(@Param('id') id: string) {
    await this.deleteDocumentUseCase.execute(id);
    return { success: true, message: 'Dokumen berhasil dihapus' };
  }
}