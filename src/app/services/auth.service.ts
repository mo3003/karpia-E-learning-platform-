import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, switchMap, tap, timeout } from 'rxjs';

export interface User {
  id?: number;
  studentId?: number;
  name: string;
  username?: string;
  email: string;
  avatar?: string;
  phoneNumber?: string;
  address?: string;
  gender?: string | null;
}

export interface StudentProfileResponse {
  id?: number;
  studentId?: number;
  userId?: number;
  name?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  gender?: string | null;
  avatar?: string;
  data?: StudentProfileResponse;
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

export interface LoginPayload {
  token?: string | {
    accessToken?: string;
    refreshToken?: string;
    tokenType?: string;
    expiresIn?: number;
  };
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

export interface LoginResponse extends LoginPayload {
  data?: LoginPayload;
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
  get isAuthenticated(): boolean {
    return !!localStorage.getItem('kapiaToken');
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
        .pipe(timeout({ first: 3000 })),
      email
    );
  }

  register(data: StudentRegisterRequest): Observable<StudentRegisterResponse> {
    return this.http.post<StudentRegisterResponse>(
      `${this.apiUrl}/register/student`,
      data
    );
  }

  getMyProfile(): Observable<StudentProfileResponse> {
    return this.http.get<StudentProfileResponse>('/api/v1/users/me').pipe(
      tap((response) => this.syncCurrentUser(response.data ?? response))
    );
  }

  private syncCurrentUser(profile: StudentProfileResponse): void {
    const currentUser = this.currentUser;
    if (!currentUser) return;
    const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    const updatedUser: User = {
      ...currentUser,
      name: fullName || profile.name || currentUser.name,
      username: profile.username || currentUser.username,
      email: profile.email || currentUser.email,
      phoneNumber: profile.phoneNumber || currentUser.phoneNumber,
      gender: profile.gender ?? currentUser.gender,
    };
    localStorage.setItem('kapiaUser', JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
  }

  updateMyProfile(profile: Pick<StudentProfileResponse, 'username' | 'firstName' | 'lastName' | 'gender' | 'phoneNumber'>): Observable<StudentProfileResponse> {
    return this.http.put<StudentProfileResponse>('/api/v1/users/me', profile).pipe(
      switchMap((updated) =>
        this.getMyProfile().pipe(catchError(() => of(updated)))
      ),
      timeout({ first: 10000 })
    );
  }

  private saveSession(
    request: Observable<LoginResponse>,
    fallbackEmail: string
  ): Observable<LoginResponse> {
    return request.pipe(
      tap((response) => {
        const payload = response.data ?? response;
        const userData = { ...payload, ...payload.user };
        const name =
          userData.name ||
          userData.username ||
          [userData.firstName, userData.lastName].filter(Boolean).join(' ') ||
          userData.email ||
          fallbackEmail;
        const user: User = {
          id: userData.id ?? userData.userId ?? userData.studentId,
          studentId: userData.studentId ?? userData.id,
          name,
          username: userData.username,
          email: userData.email || fallbackEmail,
          avatar: userData.avatar,
          phoneNumber: userData.phoneNumber,
          address: userData.address,
          gender: userData.gender,
        };
        const token =
          (typeof payload.token === 'string'
            ? payload.token
            : payload.token?.accessToken) ??
          payload.accessToken ??
          payload.jwt;

        if (!token) {
          localStorage.removeItem('kapiaToken');
          localStorage.removeItem('kapiaUser');
          localStorage.removeItem('auth_token');
          this.currentUserSubject.next(null);
          throw new Error('Login response did not include an authentication token.');
        }

        // Keep the application's canonical key clean of old test or legacy values.
        localStorage.removeItem('auth_token');
        localStorage.setItem('kapiaToken', token);
        localStorage.setItem('kapiaUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }
  logout(): void {
    localStorage.removeItem('kapiaToken');
    localStorage.removeItem('kapiaUser');
    localStorage.removeItem('auth_token');
    this.currentUserSubject.next(null);
  }
}
