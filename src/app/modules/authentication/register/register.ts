import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
    this.errorMessage = '';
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

    this.authService.register(data).subscribe({
      next: (response: StudentRegisterResponse) => {
        console.log('Registration successful:', response);
        // Registration does not return a session token, so sign in with the
        // newly created credentials before opening the profile.
        this.authService.login(data.email, data.password).subscribe({
          next: () => this.router.navigateByUrl(this.getReturnUrl()),
          error: () => this.router.navigate(['/login'], {
            queryParams: { registered: 'true' },
          }),
        });
      },
      error: (error) => {
        console.error('Registration error:', error);
        this.errorMessage =
          error.error?.message || 'Could not create your account. Please try again.';
      },
    });
  }

  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : '/home';
  }
}
