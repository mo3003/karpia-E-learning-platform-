
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  studentName: string;

  constructor(authService: AuthService) {
    this.studentName = authService.currentUser?.name ?? 'Student';
  }

  enrolledCourses = [
    {
      id: 1,
      title: 'Introduction to Cybersecurity',
      image: '/img/course-1.png',
      progress: 75
    },
    {
      id: 2,
      title: 'Network Security',
      image: '/img/course-2.png',
      progress: 45
    },
    {
      id: 3,
      title: 'Cloud Security',
      image: '/img/course-5.png',
      progress: 30
    }
  ];

  completedCourses = 2;

}
