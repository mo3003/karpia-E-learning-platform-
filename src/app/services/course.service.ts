import { Injectable } from '@angular/core';
import { Course } from '../model/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private courses: Course[] = [
    {
      id: 1,
      title: 'Introduction To Cybersecurity',
      category: 'Beginner',
      description: 'Learn the fundamentals of cybersecurity and online safety.',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b',
      price: 25,
      rating: 4.8,
      lessons: 12,
      duration: '4 Hours'
    },
    {
      id: 2,
      title: 'Network Security',
      category: 'Intermediate',
      description: 'Understand network security and protection techniques.',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
      price: 35,
      rating: 4.9,
      lessons: 15,
      duration: '6 Hours'
    },
    {
      id: 3,
      title: 'Cybersecurity Risk Management',
      category: 'Advanced',
      description: 'Learn how to identify and manage cybersecurity risks.',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31',
      price: 45,
      rating: 4.7,
      lessons: 18,
      duration: '8 Hours'
    },
    {
      id: 4,
      title: 'Ethical Hacking And Penetration Testing',
      category: 'Advanced',
      description: 'Explore ethical hacking and penetration testing concepts.',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3',
      price: 50,
      rating: 4.9,
      lessons: 20,
      duration: '10 Hours'
    },
    {
      id: 5,
      title: 'Cloud Security',
      category: 'Intermediate',
      description: 'Learn to protect cloud systems and applications.',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa',
      price: 39,
      rating: 4.8,
      lessons: 14,
      duration: '6 Hours'
    },
    {
      id: 6,
      title: 'Cybersecurity Law And Regulations',
      category: 'Beginner',
      description: 'Understand cybersecurity laws and digital regulations.',
      image: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744',
      price: 30,
      rating: 4.6,
      lessons: 10,
      duration: '3 Hours'
    }
  ];

  getCourses(): Course[] {
    return this.courses;
  }
}
