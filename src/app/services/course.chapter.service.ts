import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, CourseChapter } from '../model/course.chapter.model';
import { environment } from '../environment/environment';

export interface CreateCourseChapterPayload {
  courseId: number;
  title: string;
  contentUrl: string;
  chapterOrder: number;
}

export type UpdateCourseChapterPayload = Partial<CreateCourseChapterPayload>;

@Injectable({
  providedIn: 'root',
})
export class CourseChapterService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getChaptersByCourseId(courseId: number): Observable<CourseChapter[]> {
    return this.http
      .get<ApiResponse<CourseChapter[]> | CourseChapter[]>(
        this.v1Url(`courses/${courseId}/chapters`)
      )
      .pipe(map((res) => this.normalizeChapters(res)));
  }

  getChaptersByCourseQuery(courseId: number): Observable<CourseChapter[]> {
    const params = new HttpParams().set('courseId', courseId);
    return this.http
      .get<ApiResponse<CourseChapter[]> | CourseChapter[]>(
        this.v1Url('chapters'),
        { params }
      )
      .pipe(map((res) => this.normalizeChapters(res)));
  }

  getChapterById(chapterId: number): Observable<CourseChapter> {
    return this.http
      .get<ApiResponse<CourseChapter> | CourseChapter>(
        this.v1Url(`chapters/${chapterId}`)
      )
      .pipe(map((res) => this.unwrapItem(res)));
  }

  createChapter(payload: CreateCourseChapterPayload): Observable<CourseChapter> {
    return this.http
      .post<ApiResponse<CourseChapter> | CourseChapter>(
        this.v1Url('chapters'),
        payload
      )
      .pipe(map((res) => this.unwrapItem(res)));
  }

  updateChapter(
    chapterId: number,
    payload: UpdateCourseChapterPayload
  ): Observable<CourseChapter> {
    return this.http
      .put<ApiResponse<CourseChapter> | CourseChapter>(
        this.v1Url(`chapters/${chapterId}`),
        payload
      )
      .pipe(map((res) => this.unwrapItem(res)));
  }

  deleteChapter(chapterId: number): Observable<ApiResponse<unknown> | void> {
    return this.http.delete<ApiResponse<unknown> | void>(
      this.v1Url(`chapters/${chapterId}`)
    );
  }

  private v1Url(path: string): string {
    const cleanBase = this.baseUrl.replace(/\/+$/, '');
    const cleanPath = path.replace(/^\/+/, '');
    return cleanBase.endsWith('/v1')
      ? `${cleanBase}/${cleanPath}`
      : `${cleanBase}/v1/${cleanPath}`;
  }

  private normalizeChapters(
    res: ApiResponse<CourseChapter[]> | CourseChapter[]
  ): CourseChapter[] {
    const list = Array.isArray(res) ? res : res?.data ?? [];
    return [...list].sort(
      (a, b) =>
        (a.chapterOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.chapterOrder ?? Number.MAX_SAFE_INTEGER)
    );
  }

  private unwrapItem(
    res: ApiResponse<CourseChapter> | CourseChapter
  ): CourseChapter {
    if (res && typeof res === 'object' && 'data' in res) {
      return res.data;
    }
    return res as CourseChapter;
  }
}