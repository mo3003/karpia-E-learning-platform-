import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, StudentProfileResponse } from '../../../services/auth.service';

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
    email: '',
    phone: '',
    address: '',
    role: 'Student'
  };
  draftStudent = { ...this.student };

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
    const name = profile.name || [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.username;
    this.student = {
      ...this.student,
      name: name || this.student.name,
      email: profile.email || this.student.email,
      phone: profile.phoneNumber || this.student.phone,
      address: profile.address || this.student.address,
    };
    this.draftStudent = { ...this.student };
  }

  openEditProfile(): void {
    this.draftStudent = { ...this.student };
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
    const nameParts = this.draftStudent.name.trim().split(/\s+/);
    const firstName = nameParts.shift() ?? '';
    const lastName = nameParts.join(' ');
    this.authService.updateMyProfile({
      firstName,
      lastName,
      email: this.draftStudent.email,
      phoneNumber: this.draftStudent.phone,
    }).subscribe({
      next: (response) => {
        this.student = { ...this.student, ...this.draftStudent };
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
