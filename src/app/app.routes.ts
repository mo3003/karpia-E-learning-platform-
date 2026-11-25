import { Routes } from '@angular/router';
import { Login } from './modules/authentication/login/login';
import { Home } from './modules/home/home';
import { Register } from './modules/authentication/register/register';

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
    path: '**',
    redirectTo: ''
  }
];
