export interface ChapterRevision {
  id: string;
  chapterId: string;
  content: string;
  wordCount: number;
  savedAt: Date;
  note?: string;
}