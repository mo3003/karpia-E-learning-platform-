import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, switchMap, tap, timeout } from 'rxjs';
import { User, LoginResponse, StudentRegisterRequest, StudentRegisterResponse, StudentProfileResponse, GoogleLinkChallenge, GoogleExchangeResponse, ResetPasswordRequest } from '../model/auth.model';
import { ApiResponse } from '../model/api-respone.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = '/api/v1/auth';
  private readonly googleLinkChallengeKey = 'kapiaGoogleLinkChallenge';
  private pendingRegistration: StudentRegisterRequest | null = null;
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

  exchangeGoogleCode(code: string): Observable<GoogleExchangeResponse> {
    return this.http.post<GoogleExchangeResponse>(
      `${this.apiUrl}/google/exchange`,
      { code }
    );
  }

  completeGoogleLogin(response: GoogleExchangeResponse): Observable<LoginResponse> {
    const authResponse = response.data?.authResponse;
    const loginResponse = (authResponse ?? response) as LoginResponse;
    return this.saveSession(
      of(loginResponse),
      authResponse?.email ?? response.email ?? response.data?.email ?? ''
    );
  }

  /** Keep the short-lived linking challenge in this tab only; never put it in a URL. */
  rememberGoogleLinkChallenge(challenge: GoogleLinkChallenge): void {
    sessionStorage.setItem(this.googleLinkChallengeKey, JSON.stringify({
      ...challenge,
      expiresAt: Date.now() + challenge.expiresIn * 1000,
    }));
  }

  getGoogleLinkChallenge(): (GoogleLinkChallenge & { expiresAt: number }) | null {
    const saved = sessionStorage.getItem(this.googleLinkChallengeKey);
    if (!saved) return null;
    try {
      return JSON.parse(saved) as GoogleLinkChallenge & { expiresAt: number };
    } catch {
      this.clearGoogleLinkChallenge();
      return null;
    }
  }

  clearGoogleLinkChallenge(): void {
    sessionStorage.removeItem(this.googleLinkChallengeKey);
  }

  verifyGoogleAccountLink(challengeId: string, otp: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/google/link/verify`, {
      challengeId,
      otp,
    }).pipe(
      tap((response) => {
        const payload = response.data ?? response;
        if (!payload.token && !payload.accessToken && !payload.jwt) {
          throw new Error('Google account linking response did not include an authentication token.');
        }
      }),
      switchMap((response) => this.saveSession(of(response), '')),
      tap(() => this.clearGoogleLinkChallenge())
    );
  }

  register(data: StudentRegisterRequest): Observable<StudentRegisterResponse> {
    return this.http.post<StudentRegisterResponse>(
      `${this.apiUrl}/register/student`,
      data
    );
  }

  rememberPendingRegistration(data: StudentRegisterRequest): void {
    this.pendingRegistration = data;
  }

  getPendingRegistration(): StudentRegisterRequest | null {
    return this.pendingRegistration;
  }

  clearPendingRegistration(): void {
    this.pendingRegistration = null;
  }

  sendEmailOtp(email: string): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/otp/send`, { email });
  }

  sendPasswordResetOtp(email: string): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.apiUrl}/forgot-password`,
      { email }
    );
  }

  verifyEmail(email: string, code: string): Observable<ApiResponse<null>> {
    return this.verifyOtp(email, code);
  }

  verifyOtp(email: string, otp: string): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/otp/verify`, { email, otp });
  }

  verifyPasswordResetOtp(email: string, otp: string): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.apiUrl}/forget-password/verify-otp`,
      { email, otp }
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/reset-password`, {
      email: request.email,
      newPassword: request.newPassword,
      confirmPassword: request.confirmPassword,
    });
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
        const refreshToken = typeof payload.token === 'object'
          ? payload.token.refreshToken
          : payload.refreshToken;
        if (refreshToken) localStorage.setItem('kapiaRefreshToken', refreshToken);
        else localStorage.removeItem('kapiaRefreshToken');
        localStorage.setItem('kapiaUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }
  logout(): void {
    localStorage.removeItem('kapiaToken');
    localStorage.removeItem('kapiaUser');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('kapiaRefreshToken');
    this.clearGoogleLinkChallenge();
    this.currentUserSubject.next(null);
  }
}
