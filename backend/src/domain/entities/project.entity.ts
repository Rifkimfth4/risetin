export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  researchType: string | null;
  status: string;
  preferredChapters: number;
  fontSize: number;
  fontFamily: string;
  outline: string | null;
  createdAt: Date;
  updatedAt: Date;
}