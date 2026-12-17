import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { ContactRequest } from '../model/contact.model';


@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly apiUrl = `${environment.apiUrl}/v1/contact`;

  constructor(private http: HttpClient) {}

  sendMessage(request: ContactRequest): Observable<unknown> {
    return this.http.post(this.apiUrl, request);
  }
}
