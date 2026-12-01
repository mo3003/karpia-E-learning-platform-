import { Routes } from '@angular/router';
import { Login } from './modules/authentication/login/login';
import { Home } from './modules/home/home';
import { Register } from './modules/authentication/register/register';
import { Dashboard } from './modules/student/dashboard/dashboard';
import { Profile } from './modules/student/profile/profile';
import { Dashboard as AdminDashboard } from './modules/admin/dashboard/dashboard';

export const routes: Routes = [
    {
    path: '',
    component: Home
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
