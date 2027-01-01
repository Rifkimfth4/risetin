import { Injectable, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import mammoth from 'mammoth';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');

@Injectable()
export class DocumentParserService {
  async extractText(filePath: string, fileType: 'PDF' | 'DOCX'): Promise<string> {
    if (!fs.existsSync(filePath)) {
      throw new BadRequestException('File tidak ditemukan di server');
    }

    try {
      if (fileType === 'PDF') {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        const text = data.text.trim();
        if (!text) {
          throw new BadRequestException('PDF tidak memiliki teks yang bisa dibaca (mungkin hasil scan gambar)');
        }
        return text;
      }

      if (fileType === 'DOCX') {
        const result = await mammoth.extractRawText({ path: filePath });
        const text = result.value.trim();
        if (!text) {
          throw new BadRequestException('Dokumen DOCX kosong atau tidak bisa dibaca');
        }
        return text;
      }

      throw new BadRequestException('Tipe file tidak didukung');
    } catch (error: any) {
      throw new BadRequestException(`Gagal membaca dokumen: ${error.message}`);
    }
  }

  getFileType(originalName: string): 'PDF' | 'DOCX' {
    const ext = path.extname(originalName).toLowerCase();
    if (ext === '.pdf') return 'PDF';
    if (ext === '.docx') return 'DOCX';
    throw new BadRequestException('Format tidak didukung. Gunakan PDF atau DOCX');
  }
}