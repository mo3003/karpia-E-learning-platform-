import { Routes } from '@angular/router';
import { Login } from './modules/authentication/login/login';
import { Home } from './modules/home/home';
import { Register } from './modules/authentication/register/register';
import { Dashboard } from './modules/student/dashboard/dashboard';
import { Profile } from './modules/student/profile/profile';
import { Dashboard as AdminDashboard } from './modules/admin/dashboard/dashboard';
import { CourseDetails } from './modules/home/components/course-details/course-details';
import { Courses } from './modules/home/components/courses/courses';
import { About } from './modules/about/about';
import { Contact } from './modules/contact/contact';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'courses',
    component: Courses,
    pathMatch: 'full'
  },
  {
    path: 'courses/:id',
    component: CourseDetails,
    canActivate: [authGuard]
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
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'student/dashboard',
    component: Dashboard
  },
  {
    path: 'student/profile',
    component: Profile
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboard
  },
  {
    path: '**',
    redirectTo: ''
  }
];
