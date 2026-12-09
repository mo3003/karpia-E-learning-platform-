import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { Category } from '../model/category.model';
import { ApiResponse } from '../model/api-respone.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly apiUrl = '/api/v1/categories';
  constructor(private http: HttpClient) {}
  getCategories(): Observable<Category[]> {
    return this.http
    .get<ApiResponse<Category[]>>(this.apiUrl)
    .pipe(
        map(response => response.data)
    );
  }
}
