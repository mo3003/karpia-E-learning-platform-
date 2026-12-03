import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  student = {
    name: 'Nichole Perkins',
    email: 'nichole@gmail.com',
    phone: '+855 10 229 105',
    address: 'Phnom Penh, Cambodia',
    role: 'Student'
  };

  constructor(private authService: AuthService, private router: Router) {
    const user = this.authService.currentUser;
    if (user) {
      this.student = {
        ...this.student,
        name: user.name || this.student.name,
        email: user.email || this.student.email,
      };
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
