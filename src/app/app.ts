import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Navbar } from './layout/navbar/navbar';
import { Footer } from './layout/footer/footer';

@Component({
  imports: [RouterOutlet, Navbar, Footer],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Karpia-E-Learning-Platform');

  constructor(protected router: Router) {}

  get isVerificationPage(): boolean {
    return this.router.url.startsWith('/verify-email');
  }

  get isForgotPasswordPage(): boolean {
    return this.router.url.startsWith('/forgot-password');
  }
}
