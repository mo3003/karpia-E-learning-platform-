import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StudentRegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: string | null;
}

export interface StudentRegisterResponse {
  userId: number;
  studentId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  register(data: StudentRegisterRequest): Observable<StudentRegisterResponse> {
    return this.http.post<StudentRegisterResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }
}
