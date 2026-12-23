import { Component, ElementRef, OnDestroy, QueryList, ViewChildren, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.css',
})
export class VerifyEmail implements OnDestroy {
  @ViewChildren('digitInput') digitInputs!: QueryList<ElementRef<HTMLInputElement>>;

  readonly isSubmitting = signal(false);
  readonly isResending = signal(false);
  readonly resendCountdown = signal(60);
  email = '';
  digits = ['', '', '', '', '', ''];
  errorMessage = '';
  successMessage = '';
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
  ) {
    this.email = this.route.snapshot.queryParamMap.get('email') ?? '';
    this.errorMessage = this.route.snapshot.queryParamMap.get('sendError') ?? '';
    if (this.errorMessage) {
      this.resendCountdown.set(0);
    } else {
      this.startResendCountdown();
    }
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  onDigitInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const pasted = input.value.replace(/\D/g, '').slice(0, 6);

    if (pasted.length > 1) {
      this.digits = [...pasted, ...Array(6 - pasted.length).fill('')];
      this.focusDigit(Math.min(pasted.length, 5));
    } else {
      this.digits[index] = pasted;
      input.value = pasted;
      if (pasted && index < 5) this.focusDigit(index + 1);
    }
    this.errorMessage = '';
    this.successMessage = '';

    if (this.digits.join('').length === 6 && !this.isSubmitting()) {
      this.verify();
    }
  }

  onDigitKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.digits[index] && index > 0) {
      this.focusDigit(index - 1);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.focusDigit(index - 1);
    } else if (event.key === 'ArrowRight' && index < 5) {
      this.focusDigit(index + 1);
    }
  }

  verify(): void {
    if (this.isSubmitting()) return;
    this.errorMessage = '';
    this.successMessage = '';
    const code = this.digits.join('');
    if (!this.email) {
      this.errorMessage = 'Email address is missing. Please register again.';
      return;
    }
    if (code.length !== 6) {
      this.errorMessage = 'Enter the 6-digit verification code.';
      return;
    }

    this.isSubmitting.set(true);
    this.authService.verifyEmail(this.email, code)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.authService.clearPendingRegistration();
          this.router.navigateByUrl('/');
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'We could not verify this code. Check it and try again.';
        },
      });
  }

  resendCode(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (this.resendCountdown() > 0 || this.isResending()) return;
    if (!this.email) {
      this.errorMessage = 'Email address is missing. Please register again.';
      return;
    }

    this.isResending.set(true);
    this.authService.sendEmailOtp(this.email)
      .pipe(finalize(() => this.isResending.set(false)))
      .subscribe({
        next: (response) => {
          this.successMessage = response?.message || 'A new verification code was sent. Please check your email.';
          this.startResendCountdown();
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'We could not send a new code. Please try again.';
        },
      });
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

  private focusDigit(index: number): void {
    setTimeout(() => this.digitInputs?.get(index)?.nativeElement.focus());
  }
}
