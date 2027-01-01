import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiAnalyzerService } from './ai-analyzer.service';

jest.mock('@nestjs/common', () => ({
  Injectable: () => (target: Function) => target,
  Logger: jest.fn().mockImplementation(() => ({
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  })),
}));

jest.mock('@nestjs/config', () => ({
  ConfigService: jest.fn().mockImplementation(() => ({
    get: () => 'test-api-key-with-more-than-20-chars',
  })),
}));

describe('AiAnalyzerService', () => {
  let service: AiAnalyzerService;
  let generateContent: jest.Mock;
  let getGenerativeModel: jest.SpyInstance;

  beforeEach(() => {
    generateContent = jest.fn();
    const model = {
      generateContent,
    } as ReturnType<GoogleGenerativeAI['getGenerativeModel']>;
    getGenerativeModel = jest
      .spyOn(GoogleGenerativeAI.prototype, 'getGenerativeModel')
      .mockReturnValue(model);

    service = new AiAnalyzerService(
      new ConfigService({ GEMINI_API_KEY: 'test-api-key-with-more-than-20-chars' }),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses the current Gemini model and returns its JSON response', async () => {
    const expected = {
      revisedText: 'Teks hasil revisi.',
      explanation: ['Bahasa diperbaiki.'],
    };
    generateContent.mockResolvedValue({
      response: { text: () => JSON.stringify(expected) },
    });

    await expect(
      service.analyzeWriting('Draf tulisan untuk dianalisis lebih lanjut.', 'skripsi'),
    ).resolves.toEqual(expected);

    expect(getGenerativeModel).toHaveBeenCalledWith({ model: 'gemini-3.8-flash' });
  });

  it('falls back to the dynamic response when the Gemini model fails', async () => {
    generateContent.mockRejectedValue(new Error('model unavailable'));

    const result = await service.analyzeWriting(
      'Saya bikin penelitian ini untuk menguji hasil awal.',
      'skripsi',
    );

    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(result.revisedText).toContain('menyebabkan');
    expect(result.explanation).not.toHaveLength(0);
  });
});
