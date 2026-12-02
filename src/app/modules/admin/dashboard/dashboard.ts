import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  adminName = 'Administrator';

  statistics = [
    { title: 'Total Students', value: 1250, icon: '👨‍🎓' },
    { title: 'Total Courses', value: 48, icon: '📚' },
    { title: 'Instructors', value: 18, icon: '👨‍🏫' },
    { title: 'Total Enrollments', value: 3200, icon: '📝' }
  ];

  recentCourses = [
    {
      id: 1,
      title: 'Introduction to Cybersecurity',
      instructor: 'John Smith',
      students: 320,
      status: 'Published'
    },
    {
      id: 2,
      title: 'Web Development',
      instructor: 'Sarah Johnson',
      students: 250,
      status: 'Published'
    },
    {
      id: 3,
      title: 'Database Management',
      instructor: 'David Lee',
      students: 180,
      status: 'Pending'
    }
  ];

  recentStudents = [
    {
      name: 'Nichole Perkins',
      email: 'nichole@gmail.com',
      date: 'Dec 01, 2026'
    },
    {
      name: 'Michael Brown',
      email: 'michael@gmail.com',
      date: 'Nov 30, 2026'
    },
    {
      name: 'Emily Davis',
      email: 'emily@gmail.com',
      date: 'Nov 29, 2026'
    }
  ];
}