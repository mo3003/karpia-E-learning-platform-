import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-google-link-verify',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './google-link-verify.html',
})
export class GoogleLinkVerify implements OnInit, OnDestroy {
  readonly isSubmitting = signal(false);
  readonly secondsRemaining = signal(0);
  email = '';
  challengeId = '';
  otp = '';
  errorMessage = '';
  private expiresAt = 0;
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  get countdownMinutes(): number {
    return Math.floor(this.secondsRemaining() / 60);
  }

  get countdownSeconds(): string {
    return String(this.secondsRemaining() % 60).padStart(2, '0');
  }

  ngOnInit(): void {
    const challenge = this.authService.getGoogleLinkChallenge();
    if (!challenge) return;
    this.email = challenge.email;
    this.challengeId = challenge.challengeId;
    this.expiresAt = challenge.expiresAt;
    this.updateCountdown();
    if (this.secondsRemaining() > 0) {
      this.countdownInterval = setInterval(() => this.updateCountdown(), 1000);
    }
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  verify(): void {
    this.errorMessage = '';
    if (!this.challengeId) {
      this.errorMessage = 'This verification session is unavailable. Restart Google Login to try again.';
      return;
    }
    if (this.secondsRemaining() <= 0) {
      this.expireChallenge();
      return;
    }
    if (!/^\d{6}$/.test(this.otp)) {
      this.errorMessage = 'Enter the 6-digit code from your email.';
      return;
    }

    this.isSubmitting.set(true);
    this.authService.verifyGoogleAccountLink(this.challengeId, this.otp)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.otp = '';
          this.authService.clearGoogleLinkChallenge();
          this.router.navigateByUrl('/student/dashboard');
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || error?.message || 'We could not verify the code. Please try again.';
        },
      });
  }

  onOtpInput(value: string): void {
    this.otp = value.replace(/\D/g, '').slice(0, 6);
  }

  restartGoogleLogin(): void {
    this.otp = '';
    this.challengeId = '';
    this.authService.clearGoogleLinkChallenge();
    window.location.href = 'https://displease-cardigan-silt.ngrok-free.dev/oauth2/authorization/google';
  }

  private updateCountdown(): void {
    const remaining = Math.max(0, Math.ceil((this.expiresAt - Date.now()) / 1000));
    this.secondsRemaining.set(remaining);
    if (remaining === 0) this.expireChallenge();
  }

  private expireChallenge(): void {
    this.authService.clearGoogleLinkChallenge();
    this.challengeId = '';
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.countdownInterval = null;
    this.errorMessage = 'This verification code has expired. Restart Google Login to try again.';
  }
}
