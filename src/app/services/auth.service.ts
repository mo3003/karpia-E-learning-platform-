import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, timeout } from 'rxjs';

export interface User {
  id?: number;
  name: string;
  email: string;
  avatar?: string;
}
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
  
export interface LoginResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  user?: User;
  id?: number;
  userId?: number;
  studentId?: number;
  name?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: string;
}
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = '/api/v1/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getSavedUser()
  );
  currentUser$ = this.currentUserSubject.asObservable();
  constructor(private http: HttpClient) {}
  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }
  private getSavedUser(): User | null {
    const savedUser = localStorage.getItem('kapiaUser');
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser) as User;
    } catch {
      localStorage.removeItem('kapiaUser');
      return null;
    }
  }
  login(email: string, password: string): Observable<LoginResponse> {
    return this.saveSession(
      this.http
        .post<LoginResponse>(
          `${this.apiUrl}/login/student`,
          { email, password }
        )
        .pipe(timeout({ first: 2000 })),
      email
    );
  }

  register(data: StudentRegisterRequest): Observable<StudentRegisterResponse> {
    return this.http.post<StudentRegisterResponse>(
      `${this.apiUrl}/register/student`,
      data
    );
  }

  private saveSession(
    request: Observable<LoginResponse>,
    fallbackEmail: string
  ): Observable<LoginResponse> {
    return request.pipe(
      tap((response) => {
        const userData = { ...response, ...response.user };
        const name =
          userData.name ||
          userData.username ||
          [userData.firstName, userData.lastName].filter(Boolean).join(' ') ||
          userData.email ||
          fallbackEmail;
        const user: User = {
          id: userData.id ?? userData.userId ?? userData.studentId,
          name,
          email: userData.email || fallbackEmail,
          avatar: userData.avatar,
        };
        const token = response.token ?? response.accessToken ?? response.jwt;

        if (token) {
          localStorage.setItem('kapiaToken', token);
        }
        localStorage.setItem('kapiaUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }
  logout(): void {
    localStorage.removeItem('kapiaToken');
    localStorage.removeItem('kapiaUser');
    this.currentUserSubject.next(null);
  }
}
