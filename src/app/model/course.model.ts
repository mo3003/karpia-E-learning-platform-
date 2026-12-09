export interface Course {
  id: number;
  categoryId: number;
  createdByAdminId: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  status: string;
  language: string;
  skillLevel: string;
  createdAt: string;
  updatedAt: string;
}