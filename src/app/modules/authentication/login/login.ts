import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { timeout, finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  showPassword = false;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';
  noticeMessage = '';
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
    if (this.route.snapshot.queryParamMap.has('returnUrl')) {
      this.noticeMessage = 'Please log in to view this course.';
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      if (returnUrl) {
        this.registerQueryParams = { returnUrl };
      }
    }
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
    if (this.authService.currentUser) {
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
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.isSubmitting = true;
    const { email, password } = this.loginForm.value;
    this.authService.login(email, password)
    .pipe(
      timeout({ first: 2000 }),
      finalize(() => {
        this.isSubmitting = false;
      })
    )
    .subscribe({
      next: () => {
        this.router.navigateByUrl(this.getReturnUrl());
      },
      error: (error) => {
        console.error('Login error:', error);
        console.log('HTTP status:', error.status);
        if ([400, 401, 403, 422].includes(error.status)) {
            this.errorMessage = 'Incorrect email or password. Please try again.';
        } else if (error.name === 'TimeoutError') {
            this.errorMessage = 'Login request timed out. Please try again.';
        } else if (error.status === 0) {
            this.errorMessage = 'Unable to connect to the server.';
        } else {
            this.errorMessage = 'Login failed. Please try again.';
        }
      },
    });
  }
  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
    ? returnUrl
    : '/student/profile';
  }
}
