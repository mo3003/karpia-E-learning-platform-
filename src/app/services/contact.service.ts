import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

export interface ContactRequest {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly apiUrl = `${environment.apiUrl}/v1/contact`;

  constructor(private http: HttpClient) {}

  sendMessage(request: ContactRequest): Observable<unknown> {
    return this.http.post(this.apiUrl, request);
  }
}
