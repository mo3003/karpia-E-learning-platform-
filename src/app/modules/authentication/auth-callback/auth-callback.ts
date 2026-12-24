import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { GoogleExchangeResponse } from '../../../model/auth.model';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './auth-callback.html',
})
export class AuthCallback implements OnInit {
  readonly isExchanging = signal(true);
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const code = new URLSearchParams(window.location.search).get('code');
    // Remove the one-time code from the visible URL and browser history promptly.
    window.history.replaceState({}, document.title, window.location.pathname);

    if (!code) {
      this.fail('The Google sign-in code is missing. Please try signing in again.');
      return;
    }

    this.authService.exchangeGoogleCode(code)
      .pipe(finalize(() => this.isExchanging.set(false)))
      .subscribe({
        next: (response) => this.handleExchangeResponse(response),
        error: (error) => {
          this.fail(error?.error?.message || 'Google sign-in could not be completed. Please try again.');
        },
      });
  }

  private handleExchangeResponse(response: GoogleExchangeResponse): void {
    const payload = response.data ?? response;
    const challengeId = payload.challengeId;
    if (challengeId) {
      if (!payload.email || !payload.expiresIn) {
        this.fail('The email verification response was incomplete. Please restart Google sign-in.');
        return;
      }
      this.authService.rememberGoogleLinkChallenge({
        challengeId,
        email: payload.email,
        expiresIn: payload.expiresIn,
      });
      void this.router.navigateByUrl('/google-link/verify');
      return;
    }

    this.authService.completeGoogleLogin(response).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (error) => this.fail(error?.message || 'The login response did not contain a valid session.'),
    });
  }

  private fail(message: string): void {
    this.isExchanging.set(false);
    this.errorMessage = message;
  }
}
