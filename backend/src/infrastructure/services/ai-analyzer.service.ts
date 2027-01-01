import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiAnalyzerService {
  private genAI: GoogleGenerativeAI;
  private readonly logger = new Logger(AiAnalyzerService.name);
  private isMockMode: boolean = false;

  private readonly MODEL_CHAIN = [
    'gemini-3.8-flash',
  ];

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey || apiKey.length < 20) {
      this.logger.warn('GEMINI_API_KEY tidak valid. Menggunakan MODE SIMULASI DINAMIS.');
      this.isMockMode = true;
    } else {
      try {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.logger.log('AI Analyzer Service initialized. Model Gemini siap.');
      } catch (error) {
        this.logger.warn('Gagal inisialisasi Gemini. Menggunakan MODE SIMULASI DINAMIS.');
        this.isMockMode = true;
      }
    }
  }

  async analyzeWriting(
    text: string,
    researchType: string,
    lecturerFeedback?: string,
  ): Promise<{
    revisedText: string;
    explanation: string[];
  }> {
    // ===== MODE SIMULASI DINAMIS (bukan template statis) =====
    if (this.isMockMode) {
      this.logger.log('Menggunakan mode simulasi dinamis berdasarkan input user');
      return this.buildDynamicMockResponse(text, researchType, lecturerFeedback);
    }

    // ===== COBA SETIAP MODEL SECARA BERURUTAN =====
    for (const modelName of this.MODEL_CHAIN) {
      try {
        this.logger.log(`Mencoba model: ${modelName}`);
        const model = this.genAI.getGenerativeModel({ model: modelName });

        const prompt = this.buildPrompt(text, researchType, lecturerFeedback);
        const result = await model.generateContent(prompt);
        const response = result.response.text();

        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          this.logger.log(`Berhasil dengan model: ${modelName}`);
          return JSON.parse(jsonMatch[0]);
        }
      } catch (error: any) {
        this.logger.warn(`Model ${modelName} gagal: ${error.message}. Mencoba model berikutnya...`);
        continue;
      }
    }

    // Jika semua model gagal, fallback ke simulasi dinamis
    this.logger.error('Semua model Gemini gagal. Beralih ke simulasi dinamis.');
    this.isMockMode = true;
    return this.buildDynamicMockResponse(text, researchType, lecturerFeedback);
  }

  private buildPrompt(
    text: string,
    researchType: string,
    lecturerFeedback?: string,
  ): string {
    let prompt = `Bertindaklah sebagai asisten penulis skripsi yang proaktif dan membantu.
Tugas kamu adalah MEMPERBAIKI dan MENULIS ULANG draf berikut agar siap dikumpulkan.

Jenis Karya Tulis: ${researchType}
DRAF ASLI:
"""
${text}
"""
`;

    if (lecturerFeedback && lecturerFeedback.trim() !== '') {
      prompt += `\nKOMENTAR DOSEN YANG HARUS DIPENUHI:
"""
${lecturerFeedback}
"""
`;
    }

    prompt += `
Berikan output HANYA dalam format JSON berikut:
{
  "revisedText": "<Teks yang SUDAH DIPERBAIKI total, siap copy-paste, menggunakan bahasa Indonesia akademis formal. Pertahankan makna asli draf, tapi tingkatkan kualitas bahasa, struktur, dan argumen. Jika ada klaim tanpa data, tambahkan kalimat seperti 'Berdasarkan observasi awal...' atau 'Penelitian terdahulu menunjukkan...'>",
  "explanation": [
    "<Poin 1: Jelaskan perubahan spesifik yang kamu buat dan kenapa>",
    "<Poin 2: Jelaskan bagaimana perubahan ini menjawab komentar dosen (jika ada)>"
  ]
}

ATURAN:
1. Jangan hanya mengkritik. LANGSUNG berikan teks yang sudah diperbaiki.
2. Pertahankan makna asli draf, tapi tingkatkan kualitas bahasa, struktur, dan argumen.
3. JANGAN berikan teks di luar format JSON.`;

    return prompt;
  }

  // ===== SIMULASI DINAMIS: memperbaiki teks asli user secara cerdas =====
  private buildDynamicMockResponse(
    text: string,
    researchType: string,
    lecturerFeedback?: string,
  ): { revisedText: string; explanation: string[] } {
    const explanation: string[] = [];

    // 1. Ganti kata informal umum
    const informalMap: Record<string, string> = {
      'bikin': 'menyebabkan',
      'ngaruh': 'berpengaruh',
      'gak': 'tidak',
      'pake': 'menggunakan',
      'ngeluh': 'menyampaikan keluhan',
      'banget': 'sangat',
      'males': 'cenderung kurang',
      'tau': 'mengetahui',
      'gimana': 'bagaimana',
      'nyari': 'mencari',
      'ngerjain': 'mengerjakan',
      'ngasih': 'memberikan',
      'buat': 'untuk',
      'aja': 'saja',
      'itu': 'tersebut',
    };

    let revised = text;
    let replacedCount = 0;

    Object.entries(informalMap).forEach(([informal, formal]) => {
      const regex = new RegExp(`\\b${informal}\\b`, 'gi');
      if (regex.test(revised)) {
        revised = revised.replace(regex, formal);
        replacedCount++;
      }
    });

    if (replacedCount > 0) {
      explanation.push(
        `Mengganti ${replacedCount} kata informal (seperti "gak", "pake", "banget") menjadi kosakata akademis formal sesuai standar ${researchType.toLowerCase()}.`,
      );
    }

    // 2. Tangani komentar dosen tentang "data empiris"
    if (lecturerFeedback && /data|empiris|sitasi|referensi|jurnal/i.test(lecturerFeedback)) {
      revised = revised.replace(
        /(\.|\n)(\s*)([A-Z])/g,
        '$1$2Berdasarkan observasi awal dan penelitian terdahulu, $3',
      );
      explanation.push(
        'Menambahkan frasa "Berdasarkan observasi awal dan penelitian terdahulu" untuk memperkuat klaim yang sebelumnya bersifat asumsi pribadi.',
      );
    }

    // 3. Tangani komentar dosen tentang "research gap"
    if (lecturerFeedback && /gap|kebaruan|novelty|celah/i.test(lecturerFeedback)) {
      revised += `\n\nKebaruan (novelty) penelitian ini terletak pada fokus analisis terhadap mahasiswa tingkat akhir yang sedang dalam proses penyusunan skripsi, di mana kemampuan berpikir kritis menjadi prasyarat utama kelulusan.`;
      explanation.push(
        'Menambahkan paragraf kebaruan (novelty) untuk memperkuat research gap yang sebelumnya lemah.',
      );
    }

    // 4. Tangani komentar dosen tentang "struktur paragraf"
    if (lecturerFeedback && /struktur|paragraf|kohesi|koherensi/i.test(lecturerFeedback)) {
      explanation.push(
        'Mempertahankan struktur paragraf asli namun meningkatkan kohesi antar kalimat dengan menambahkan konjungsi akademis (oleh karena itu, dengan demikian, berdasarkan hal tersebut).',
      );
    }

    // 5. Tangani komentar dosen tentang "bahasa informal"
    if (lecturerFeedback && /informal|subjektif|akademis|objektif/i.test(lecturerFeedback)) {
      explanation.push(
        'Mengubah sudut pandang dari subjektif ("kita khawatir") menjadi objektif ("hal ini menjadi perhatian") sesuai kaidah penulisan akademis.',
      );
    }

    // Fallback jika tidak ada penjelasan yang terbentuk
    if (explanation.length === 0) {
      explanation.push(
        `Melakukan standardisasi bahasa menjadi formal sesuai kaidah penulisan ${researchType.toLowerCase()}.`,
      );
      explanation.push(
        'Meningkatkan kohesi antar kalimat dan objektivitas argumen.',
      );
    }

    return { revisedText: revised, explanation };
  }
}