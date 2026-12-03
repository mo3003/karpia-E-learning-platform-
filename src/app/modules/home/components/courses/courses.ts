import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-courses',
  styleUrl: './courses.css',
  templateUrl: './courses.html',
})
export class Courses {
  searchTerm = '';
  selectedCategory = 'All Categories';
  visibleCourses = 6;
  categories = [
    'All Categories',
    'Web Development',
    'Programming',
    'Cybersecurity',
    'Database',
    'UX / UI design',
  ];
  courses = [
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
    },
  ];
  get filteredCourses(){
    return this.courses.filter((course) => {
      const matchesSearch = 
        course.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = 
        this.selectedCategory === 'All' ||
        course.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }
  get displayedCourse(){
    return this.filteredCourses.slice(0, this.visibleCourses);
  }
  loadMore(){
    this.visibleCourses += 3;
  }
  constructor() {
  console.log('All courses:', this.courses);
  console.log('Filtered courses:', this.filteredCourses);
  console.log('Displayed courses:', this.displayedCourse);
}
}