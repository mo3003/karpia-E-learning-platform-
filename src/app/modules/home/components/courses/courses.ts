import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-courses',
  styleUrl: './courses.css',
  templateUrl: './courses.html',
})
export class Courses {
  courses = [
    {
      title: 'Introduction to Cybersecurity',
      category: 'Beginner',
      price: '$29',
      description: 'Learn the fundamentals of cybersecurity and online safety.',
      icon: '🛡️',
      color: 'from-purple-600 to-blue-500'
    },
    {
      title: 'Network Security',
      category: 'Intermediate',
      price: '$39',
      description: 'Understand network protection and security techniques.',
      icon: '🌐',
      color: 'from-blue-600 to-cyan-400'
    },
    {
      title: 'Ethical Hacking',
      category: 'Advanced',
      price: '$49',
      description: 'Discover ethical hacking and penetration testing.',
      icon: '💻',
      color: 'from-gray-900 to-purple-700'
    },
    {
      title: 'Cloud Security',
      category: 'Intermediate',
      price: '$35',
      description: 'Learn how to protect cloud applications and data.',
      icon: '☁️',
      color: 'from-blue-700 to-indigo-500'
    },
    {
      title: 'Cryptography',
      category: 'Advanced',
      price: '$45',
      description: 'Explore encryption and modern data protection.',
      icon: '🔐',
      color: 'from-cyan-600 to-blue-700'
    },
    {
      title: 'Cybersecurity Fundamentals',
      category: 'Beginner',
      price: '$29',
      description: 'Build your knowledge of digital security.',
      icon: '🔍',
      color: 'from-indigo-700 to-blue-500'
    }
  ];
}