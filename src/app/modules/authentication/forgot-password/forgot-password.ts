import { Component, ElementRef, OnDestroy, QueryList, ViewChildren, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

type RecoveryStep = 'email' | 'verify' | 'password' | 'complete';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword implements OnDestroy {
  @ViewChildren('otpDigitInput') otpDigitInputs!: QueryList<ElementRef<HTMLInputElement>>;

  readonly isSubmitting = signal(false);
  readonly resendCountdown = signal(0);
  step: RecoveryStep = 'email';
  email = '';
  otp = '';
  otpDigits = ['', '', '', '', '', ''];
  newPassword = '';
  confirmPassword = '';
  showNewPassword = false;
  showConfirmPassword = false;
  errorMessage = '';
  successMessage = '';
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private authService: AuthService) {}

  ngOnDestroy(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  sendCode(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.email = this.email.trim();
    if (!this.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.errorMessage = 'Enter a valid email address.';
      return;
    }

    this.isSubmitting.set(true);
    this.otp = '';
    this.otpDigits = ['', '', '', '', '', ''];
    this.authService.sendPasswordResetOtp(this.email)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.step = 'verify';
          this.otpDigits = ['', '', '', '', '', ''];
          this.successMessage = response.message || 'A verification code was sent to your email.';
          this.startResendCountdown();
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'We could not send a code. Please try again.';
        },
      });
  }

  verifyCode(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.otp = this.otpDigits.join('');
    if (!/^\d{6}$/.test(this.otp)) {
      this.errorMessage = 'Enter the 6-digit code from your email.';
      return;
    }

    this.isSubmitting.set(true);
    this.authService.verifyPasswordResetOtp(this.email, this.otp)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.step = 'password';
          this.successMessage = response.message || 'Email verified. Create a new password.';
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'That code could not be verified. Check it and try again.';
        },
      });
  }

  savePassword(): void {
    if (this.step !== 'password') return;
    this.errorMessage = '';
    this.successMessage = '';
    if (this.newPassword.length < 8 || this.newPassword.length > 100) {
      this.errorMessage = 'Your password must be between 8 and 100 characters.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'The passwords do not match.';
      return;
    }

    this.isSubmitting.set(true);
    this.authService.resetPassword({
      email: this.email,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword,
    })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.step = 'complete';
          this.successMessage = response.message || 'Your password has been changed. You can now sign in.';
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'We could not change your password. Please try again.';
        },
      });
  }

  resendCode(): void {
    if (this.resendCountdown() > 0 || this.isSubmitting()) return;
    this.sendCode();
  }

  onOtpDigitInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 6);

    if (digits.length > 1) {
      this.otpDigits = [...digits, ...Array(6 - digits.length).fill('')];
      this.focusOtpDigit(Math.min(digits.length, 5));
    } else {
      this.otpDigits[index] = digits;
      input.value = digits;
      if (digits && index < 5) this.focusOtpDigit(index + 1);
    }

    this.errorMessage = '';
    this.successMessage = '';
    if (this.otpDigits.join('').length === 6 && !this.isSubmitting()) {
      this.verifyCode();
    }
  }

  onOtpDigitKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.otpDigits[index] && index > 0) {
      this.focusOtpDigit(index - 1);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.focusOtpDigit(index - 1);
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.focusOtpDigit(index + 1);
    }
  }

  private focusOtpDigit(index: number): void {
    setTimeout(() => this.otpDigitInputs?.get(index)?.nativeElement.focus());
  }

  private startResendCountdown(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.resendCountdown.set(60);
    this.countdownInterval = setInterval(() => {
      const remaining = this.resendCountdown() - 1;
      this.resendCountdown.set(Math.max(remaining, 0));
      if (remaining <= 0 && this.countdownInterval) {
        clearInterval(this.countdownInterval);
        this.countdownInterval = null;
      }
    }, 1000);
  }
}
