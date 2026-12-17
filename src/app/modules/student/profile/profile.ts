import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { StudentProfileResponse } from '../../../model/auth.model';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  isEditing = false;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  saveErrorMessage = '';
  saveSuccessMessage = '';
  student = {
    name: '',
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    address: '',
    role: 'Student'
  };
  draftStudent = {
    username: '',
    firstName: '',
    lastName: '',
    gender: '',
    phoneNumber: '',
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {
    this.applyProfile(this.authService.currentUser ?? {});
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.authService.getMyProfile().subscribe({
      next: (response) => {
        this.applyProfile(response.data ?? response);
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        // Keep the details returned by login visible if the profile request is unavailable.
        this.errorMessage = 'Could not refresh your profile from the server.';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private applyProfile(profile: StudentProfileResponse): void {
    const firstName = profile.firstName || this.student.firstName;
    const lastName = profile.lastName || this.student.lastName;
    const name = profile.name || [firstName, lastName].filter(Boolean).join(' ') || profile.username;
    this.student = {
      ...this.student,
      name: name || this.student.name,
      username: profile.username || this.student.username,
      firstName,
      lastName,
      email: profile.email || this.student.email,
      phone: profile.phoneNumber || this.student.phone,
      gender: profile.gender || this.student.gender,
      address: profile.address || this.student.address,
    };
  }

  openEditProfile(): void {
    this.draftStudent = {
      username: this.student.username,
      firstName: this.student.firstName,
      lastName: this.student.lastName,
      gender: this.student.gender,
      phoneNumber: this.student.phone,
    };
    this.saveErrorMessage = '';
    this.saveSuccessMessage = '';
    this.isEditing = true;
  }

  closeEditProfile(): void {
    if (this.isSaving) return;
    this.isEditing = false;
  }

  saveProfile(): void {
    this.saveErrorMessage = '';
    this.saveSuccessMessage = '';
    this.isSaving = true;
    this.authService.updateMyProfile({
      username: this.draftStudent.username,
      firstName: this.draftStudent.firstName,
      lastName: this.draftStudent.lastName,
      gender: this.draftStudent.gender || null,
      phoneNumber: this.draftStudent.phoneNumber,
    }).subscribe({
      next: (response) => {
        this.student = {
          ...this.student,
          username: this.draftStudent.username,
          firstName: this.draftStudent.firstName,
          lastName: this.draftStudent.lastName,
          name: [this.draftStudent.firstName, this.draftStudent.lastName].filter(Boolean).join(' '),
          gender: this.draftStudent.gender,
          phone: this.draftStudent.phoneNumber,
        };
        this.applyProfile(response?.data ?? response ?? {});
        this.isSaving = false;
        this.isEditing = false;
        this.saveSuccessMessage = 'Your profile has been updated.';
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.isSaving = false;
        this.saveErrorMessage = error?.name === 'TimeoutError'
          ? 'The server did not respond. Please try saving again.'
          : error?.error?.message || 'Could not save your profile. Please try again.';
        this.changeDetector.markForCheck();
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
