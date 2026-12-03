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

  private readonly courses = [
    {
      id: 1,
      title: 'Complete Web Development Bootcamp',
      category: 'Web Development',
      instructor: 'John Smith',
      price: 49.99,
      rating: 4.8,
      duration: '12 weeks',
      students: 1200,
      lessons: 45,
      image: '/img/course-1.png',
      description: 'Learn web development with John Smith. Develop practical knowledge through structured lessons.',
    },
    {
      id: 2,
      title: 'Introduction to Python Programming',
      category: 'Programming',
      instructor: 'David Lee',
      price: 39.99,
      rating: 4.7,
      duration: '8 weeks',
      students: 950,
      lessons: 32,
      image: '/img/course-2.png',
      description: 'Learn programming with David Lee. Develop practical knowledge through structured lessons.',
    },
    {
      id: 3,
      title: 'Cybersecurity Fundamentals',
      category: 'Cybersecurity',
      instructor: 'Sarah Johnson',
      price: 59.99,
      rating: 4.9,
      duration: '10 weeks',
      students: 1500,
      lessons: 40,
      image: '/img/course-3.png',
      description: 'Learn cybersecurity with Sarah Johnson. Develop practical knowledge through structured lessons.',
    },
    {
      id: 4,
      title: 'Mastering Database Management',
      category: 'Database',
      instructor: 'Michael Brown',
      price: 44.99,
      rating: 4.6,
      duration: '6 weeks',
      students: 800,
      lessons: 28,
      image: '/img/course-4.png',
      description: 'Learn database management with Michael Brown. Develop practical knowledge through structured lessons.',
    },
    {
      id: 5,
      title: 'UI/UX Design for Beginners',
      category: 'UI/UX Design',
      instructor: 'Emily Davis',
      price: 34.99,
      rating: 4.8,
      duration: '7 weeks',
      students: 1100,
      lessons: 30,
      image: '/img/course-5.png',
      description: 'Learn UI/UX design with Emily Davis. Develop practical knowledge through structured lessons.',
    },
    {
      id: 6,
      title: 'Advanced JavaScript',
      category: 'Programming',
      instructor: 'Robert Wilson',
      price: 54.99,
      rating: 4.9,
      duration: '9 weeks',
      students: 1300,
      lessons: 38,
      image: '/img/course-6.png',
      description: 'Learn programming with Robert Wilson. Develop practical knowledge through structured lessons.',
    },
  ];

  course = this.courses[0];

  modules = [
    {
      title: 'Chapter 1: Fundamentals of Cybersecurity',
      lessons: [
        'What Is Cybersecurity?',
        'Types of Cyber Threats',
        'The CIA Triad',
      ],
    },
    {
      title: 'Chapter 2: Understanding the Risk Landscape',
      lessons: [
        'Common Cyber Attacks',
        'Risk Assessment',
        'Security Vulnerabilities',
      ],
    },
    {
      title: 'Chapter 3: Cybersecurity for Organizations',
      lessons: [
        'Network Security',
        'Access Control',
        'Security Policies',
      ],
    },
    {
      title: 'Chapter 4: Protecting Systems and Networks',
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
    this.course = this.courses.find((course) => course.id === this.courseId) ?? this.courses[0];
  }

  toggleModule(index: number) {
    this.expandedModule =
      this.expandedModule === index ? -1 : index;
  }
}

