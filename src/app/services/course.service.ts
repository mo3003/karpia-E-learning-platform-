import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Course } from '../model/course.model';
import { ApiResponse, PageResponse } from '../model/api-respone.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly apiUrl = '/api/v1/courses';
  constructor(private http: HttpClient) {}
  // Get courses with optional category and keyword filters
  getCourses(
  page: number = 0,
  size: number = 10,
  categoryId?: number | null,
  keyword?: string
): Observable<ApiResponse<PageResponse<Course>>> {
  let params = new HttpParams()
    .set('page', page)
    .set('size', size);
  if (categoryId !== null && categoryId !== undefined) {
    params = params.set('categoryId', categoryId);
  }
  if (keyword && keyword.trim()) {
    params = params.set('keyword', keyword.trim());
  }
  return this.http.get<ApiResponse<PageResponse<Course>>>(
    this.apiUrl,
    { params }
  );
}
  // Get course by ID
  getCourseById(id: number): Observable<Course> {
    return this.http
      .get<ApiResponse<Course>>(`${this.apiUrl}/${id}`)
      .pipe(map(response => response.data));
  }
}
