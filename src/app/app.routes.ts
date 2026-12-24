import { Routes } from '@angular/router';
import { Login } from './modules/authentication/login/login';
import { Home } from './modules/home/home';
import { Register } from './modules/authentication/register/register';
import { VerifyEmail } from './modules/authentication/verify-email/verify-email';
import { GoogleLinkVerify } from './modules/authentication/google-link-verify/google-link-verify';
import { ForgotPassword } from './modules/authentication/forgot-password/forgot-password';
import { Dashboard } from './modules/student/dashboard/dashboard';
import { Profile } from './modules/student/profile/profile';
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
    path: 'verify-email',
    component: VerifyEmail
  },
  {
    path: 'google-link/verify',
    component: GoogleLinkVerify
  },
  {
    path: 'forgot-password',
    component: ForgotPassword
  },
  {
    path: 'student/dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },
  {
    path: 'student/profile',
    canActivate: [authGuard],
    loadComponent: () => 
      import('./modules/student/profile/profile')
        .then(m => m.Profile)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
