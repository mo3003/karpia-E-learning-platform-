import { Component } from '@angular/core';
import { Hero } from './components/hero/hero';
import { Partners } from './components/partners/partners';
import { Categories } from './components/categories/categories';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Hero, Partners, Categories],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
