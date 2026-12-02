import { Component } from '@angular/core';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {

  student = {
    name: 'Nichole Perkins',
    email: 'nichole@gmail.com',
    phone: '+855 10 229 105',
    address: 'Phnom Penh, Cambodia',
    role: 'Student'
  };

}
