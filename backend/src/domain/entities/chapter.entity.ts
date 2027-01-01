export interface Chapter {
  id: string;
  projectId: string;
  number: number;
  title: string;
  content: string;
  status: 'DRAFT' | 'REVIEW' | 'FINAL';
  wordCount: number;
  createdAt: Date;
  updatedAt: Date;
}