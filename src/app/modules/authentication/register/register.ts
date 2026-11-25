import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  showPassword = false;
  showConfirmPassword = false;
  
  constructor(private router: Router) {}

  onRegister(): void {
    this.router.navigate(['/login']);
  }
}
