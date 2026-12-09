import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  isEditing = false;
  student = {
    name: 'Nichole Perkins',
    email: 'nichole@gmail.com',
    phone: '+855 10 229 105',
    address: 'Phnom Penh, Cambodia',
    role: 'Student'
  };
  draftStudent = { ...this.student };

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

  openEditProfile(): void {
    this.draftStudent = { ...this.student };
    this.isEditing = true;
  }

  closeEditProfile(): void {
    this.isEditing = false;
  }

  saveProfile(): void {
    this.student = { ...this.student, ...this.draftStudent };
    this.isEditing = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
