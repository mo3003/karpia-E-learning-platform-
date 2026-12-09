export interface CourseChapter {
  id: number;
  courseId: number;
  title: string;
  contentUrl: string;
  chapterOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
  timestamp?: string;
  errors?: unknown;
}