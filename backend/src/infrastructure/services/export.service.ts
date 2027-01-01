import { Injectable } from '@nestjs/common';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
} from 'docx';

@Injectable()
export class ExportService {
  async generateSkripsiDocx(project: any, chapters: any[]): Promise<Buffer> {
    const children: Paragraph[] = [];

    // 1. Halaman Judul (Cover Sederhana)
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
        children: [new TextRun({ text: project.title, bold: true, size: 32, font: 'Times New Roman' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Disusun oleh:', size: 24, font: 'Times New Roman' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: project.userId, size: 24, font: 'Times New Roman' })], // Bisa diganti nama user nanti
      }),
      new Paragraph({ children: [new PageBreak()] }) // Ganti halaman
    );

    // 2. Loop setiap Bab
    for (const chapter of chapters) {
      // Judul Bab
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.LEFT,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: `BAB ${chapter.number} ${chapter.title.toUpperCase()}`,
              bold: true,
              size: 28, // 14pt
              font: 'Times New Roman',
            }),
          ],
        })
      );

      // Isi Bab (Split by newline untuk paragraf)
      const contentLines = chapter.content.split('\n');
      for (const line of contentLines) {
        if (line.trim() === '') continue; // Skip baris kosong
        children.push(
          new Paragraph({
            spacing: { after: 120, line: 360 }, // Spasi 1.5 (360 twips)
            children: [
              new TextRun({
                text: line.trim(),
                size: 24, // 12pt
                font: 'Times New Roman',
              }),
            ],
          })
        );
      }

      // Page break antar bab (kecuali bab terakhir)
      if (chapter !== chapters[chapters.length - 1]) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: { top: 1440, right: 1200, bottom: 1440, left: 1600 }, // Margin 4-4-3-3 cm (dalam twips)
            },
          },
          children: children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    return buffer;
  }
}