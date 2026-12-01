import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails {
  courseId: number;

  course = {
    id: 1,
    title: 'Introduction to Cybersecurity',
    category: 'Cybersecurity',
    instructor: 'John Smith',
    price: 75,
    rating: 4.8,
    duration: '12 weeks',
    students: 1200,
    lessons: 45,
    image: '/img/course-1.png',
    description:
      'Learn the fundamentals of cybersecurity, understand common cyber threats, and develop practical skills to protect digital systems.',
  };

  modules = [
    {
      title: 'Module 1: Fundamentals of Cybersecurity',
      lessons: [
        'What Is Cybersecurity?',
        'Types of Cyber Threats',
        'The CIA Triad',
      ],
    },
    {
      title: 'Module 2: Understanding the Risk Landscape',
      lessons: [
        'Common Cyber Attacks',
        'Risk Assessment',
        'Security Vulnerabilities',
      ],
    },
    {
      title: 'Module 3: Cybersecurity for Organizations',
      lessons: [
        'Network Security',
        'Access Control',
        'Security Policies',
      ],
    },
    {
      title: 'Module 4: Protecting Systems and Networks',
      lessons: [
        'Firewalls',
        'Encryption',
        'Incident Response',
      ],
    },
  ];

  expandedModule = 0;

  constructor(private route: ActivatedRoute) {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
  }

  toggleModule(index: number) {
    this.expandedModule =
      this.expandedModule === index ? -1 : index;
  }
}

