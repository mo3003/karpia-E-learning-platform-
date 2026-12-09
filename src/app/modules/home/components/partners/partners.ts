import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-partners',
  styleUrl: './partners.css',
  templateUrl: './partners.html',
})
export class Partners {
  companies = [
    'Wing Bank',
    'ABA Bank',
    'Vattanac',
    'ACLEDA',
    'Smart'
  ];
}
