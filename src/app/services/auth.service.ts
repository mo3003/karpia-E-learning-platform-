import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface User {
  name: string;
  email: string;
  avatar: string;
}
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getSavedUser()
  );
  currentUser$ = this.currentUserSubject.asObservable();
  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }
  private getSavedUser(): User | null {
    const savedUser = localStorage.getItem('kapiaUser');
    return savedUser ? JSON.parse(savedUser) as User : null;
  }
  login(email: string, password: string): boolean {
    if (email === 'student@kapia.com' && password === '123456') {
      const user: User = {
        name: 'Student',
        email: email,
        avatar: '',
      };
      localStorage.setItem('kapiaUser', JSON.stringify(user));
      this.currentUserSubject.next(user);
      return true;
    }
    return false;
  }
  logout(): void {
    localStorage.removeItem('kapiaUser');
    this.currentUserSubject.next(null);
  }
}
