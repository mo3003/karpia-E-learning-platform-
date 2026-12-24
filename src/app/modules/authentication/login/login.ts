import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  showPassword = false;
  isSubmitting = signal(false);
  errorMessage = '';
  successMessage = '';
  noticeMessage = '';
  socialNotice = '';
  registerQueryParams: Record<string, string> = {};
  // Login Form
  loginForm: FormGroup;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    if (this.route.snapshot.queryParamMap.get('registered') === 'true') {
      this.successMessage = 'Account created. Please log in to continue.';
    }
    if (this.route.snapshot.queryParamMap.get('verified') === 'true') {
      this.successMessage = 'Email verified. You can now log in.';
    }
    if (this.route.snapshot.queryParamMap.has('returnUrl')) {
      this.noticeMessage = 'Please log in to view this course.';
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      if (returnUrl) {
        this.registerQueryParams = { returnUrl };
      }
    }
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
      rememberMe: [false],
    });
    if (this.authService.isAuthenticated) {
      this.router.navigateByUrl(this.getReturnUrl());
    }
  }
  // Access Form Controls
  get email() {
    return this.loginForm.get('email');
  }
  get password() {
    return this.loginForm.get('password');
  }
  // Submit Login Form
  onLogin(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.clearServerError('email');
    this.clearServerError('password');
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    const { email, password } = this.loginForm.value;
    this.authService.login(email, password)
    .pipe(finalize(() => this.isSubmitting.set(false)))
    .subscribe({
      next: () => {
        this.router.navigateByUrl(this.getReturnUrl());
      },
      error: (error) => {
        this.applyLoginError(error);
      },
    });
  }

  loginWithGoogle(): void {
    this.authService.clearGoogleLinkChallenge();
    window.location.href =
      'https://displease-cardigan-silt.ngrok-free.dev/oauth2/authorization/google';
  }

  onSocialLogin(provider: 'Google' | 'Facebook'): void {
    if (provider === 'Google') {
      this.loginWithGoogle();
      return;
    }
    this.socialNotice = `${provider} sign-in will be available after OAuth is connected.`;
  }

  clearServerError(field: 'email' | 'password'): void {
    const control = this.loginForm.get(field);
    if (!control?.errors?.['serverInvalid']) return;
    const { serverInvalid: _serverInvalid, ...remainingErrors } = control.errors;
    control.setErrors(Object.keys(remainingErrors).length ? remainingErrors : null);
    this.errorMessage = '';
  }

  private applyLoginError(error: any): void {
    if (error?.name === 'TimeoutError') {
      this.errorMessage = 'The server did not respond in time. Check your connection and try again.';
      return;
    }
    if (error?.status === 0) {
      this.errorMessage = 'Cannot reach the server. Check your internet connection and try again.';
      return;
    }
    const response = error?.error;
    const fieldErrors = response?.errors;
    if (fieldErrors && typeof fieldErrors === 'object') {
      let handled = false;
      for (const field of ['email', 'password'] as const) {
        const message = fieldErrors[field];
        if (typeof message === 'string' && message.trim()) {
          this.setServerError(field, message);
          handled = true;
        }
      }
      if (handled) return;
    }
    const backendMessage = response?.message ?? response?.error;
    if (typeof backendMessage === 'string' && backendMessage.trim()) {
      this.errorMessage = backendMessage;
      return;
    }
    if (typeof error?.message === 'string' && error.message.includes('did not include an authentication token')) {
      const message = 'The email or password is incorrect. Check both and try again.';
      this.setServerError('email', message);
      this.setServerError('password', message);
      return;
    }
    this.errorMessage = 'We could not sign you in. Please try again in a moment.';
  }

  private setServerError(field: 'email' | 'password', message: string): void {
    const control = this.loginForm.get(field);
    control?.setErrors({ ...control.errors, serverInvalid: message });
    control?.markAsTouched();
  }
  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
    ? returnUrl
    : '/home';
  }
}
