import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, map, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { StudentRegisterRequest, StudentRegisterResponse } from '../../../model/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  readonly isSubmitting = signal(false);
  showPassword = false;
  showConfirmPassword = false;
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  firstName = '';
  lastName = '';
  phoneNumber = '';
  gender: string | null = null;
  errorMessage = '';
  emailErrorMessage = '';
  phoneErrorMessage = '';
  loginQueryParams: Record<string, string> = {};
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}
  ngOnInit(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl) {
      this.loginQueryParams = { returnUrl };
    }
  }
  onRegister(): void {
    if (this.isSubmitting()) return;
    this.errorMessage = '';
    this.emailErrorMessage = '';
    this.phoneErrorMessage = '';
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }
    if (!/^[0-9]{8,15}$/.test(this.phoneNumber)) {
      this.errorMessage = 'Phone number must contain 8–15 digits only.';
      return;
    }
    if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(this.email)
    ) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }
    const data: StudentRegisterRequest = {
      username: this.username,
      email: this.email,
      password: this.password,
      firstName: this.firstName,
      lastName: this.lastName,
      phoneNumber: this.phoneNumber,
      gender: this.gender,
    };

    let registrationCreated = false;
    this.isSubmitting.set(true);
    this.authService.register(data).pipe(
      tap(() => registrationCreated = true),
      switchMap((response: StudentRegisterResponse) =>
        this.authService.sendEmailOtp(data.email).pipe(
          map(() => response),
        ),
      ),
      finalize(() => this.isSubmitting.set(false)),
    ).subscribe({
      next: () => {
        this.router.navigate(['/verify-email'], {
          queryParams: { email: data.email },
        });
      },
      error: (error) => {
        console.error('Registration error:', error);
        if (registrationCreated) {
          this.router.navigate(['/verify-email'], {
            queryParams: {
              email: data.email,
              sendError: error.error?.message || 'Account created, but the verification email could not be sent.',
            },
          });
          return;
        }
        const message = error.error?.message;
        const status = error.status ?? error.error?.statusCode;
        if (
          status === 403 &&
          typeof message === 'string' &&
          /verify your email address before registering/i.test(message)
        ) {
          this.authService.rememberPendingRegistration(data);
          this.isSubmitting.set(true);
          this.authService.sendEmailOtp(data.email)
            .pipe(finalize(() => this.isSubmitting.set(false)))
            .subscribe({
              next: () => this.router.navigate(['/verify-email'], {
                queryParams: {
                  email: data.email,
                  ...(this.route.snapshot.queryParamMap.get('returnUrl')
                    ? { returnUrl: this.route.snapshot.queryParamMap.get('returnUrl')! }
                    : {}),
                },
              }),
              error: (sendError) => this.router.navigate(['/verify-email'], {
                queryParams: {
                  email: data.email,
                  sendError: sendError.error?.message || 'Could not send the verification email.',
                  ...(this.route.snapshot.queryParamMap.get('returnUrl')
                    ? { returnUrl: this.route.snapshot.queryParamMap.get('returnUrl')! }
                    : {}),
                },
              }),
            });
          return;
        }
        if (typeof message === 'string' && /phone/.test(message.toLowerCase()) && /(already|exist|taken|duplicate|registered)/i.test(message)) {
          this.phoneErrorMessage = 'Phone number already exists.';
          return;
        }
        if (typeof message === 'string' && /email/.test(message.toLowerCase()) && /(already|exist|taken|duplicate|registered)/i.test(message)) {
          this.emailErrorMessage = 'Email already exists.';
          return;
        }
        this.errorMessage =
          message || 'Could not create your account. Please try again.';
      },
    });
  }

}
