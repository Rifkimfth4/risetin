import { Injectable, Inject } from '@nestjs/common';
import { AiAnalyzerService } from '../../infrastructure/services/ai-analyzer.service';

@Injectable()
export class AnalyzeWritingUseCase {
  constructor(
    private aiAnalyzerService: AiAnalyzerService,
  ) {}

  async execute(text: string, researchType: string, lecturerFeedback?: string) {
    if (!text || text.trim().length < 30) {
      throw new Error('Tulisan terlalu pendek. Minimal 30 karakter.');
    }

    return this.aiAnalyzerService.analyzeWriting(text, researchType, lecturerFeedback);
  }
}