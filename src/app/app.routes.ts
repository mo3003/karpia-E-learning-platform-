import { Routes } from '@angular/router';
import { Login } from './modules/authentication/login/login';
import { Home } from './modules/home/home';
import { Register } from './modules/authentication/register/register';
import { Courses } from './modules/home/components/courses/courses';
import { About } from './modules/about/about';
import { Contact } from './modules/contact/contact';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'courses',
    component: Courses
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'course-details/:id',
    loadComponent: () =>
      import('./modules/home/components/course-details/course-details')
        .then(m => m.CourseDetails)
  },
  {
    path: 'about',
    component: About
  },
  {
    path: 'contact',
    component: Contact
  },
  {
    path: '**',
    redirectTo: ''
  }
];
