import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}
  // Submit Login Form
  onLogin(): void {
    this.errorMessage = '';

    const success = this.authService.login(this.email, this.password);
    if (success) {
      this.successMessage = 'Login successful.';
      this.router.navigate(['/']);
    } else {
      this.successMessage = '';
      this.errorMessage = 'Invalid email or password.';
    }
  }
}
