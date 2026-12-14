import { Component, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  mapUrl: SafeResourceUrl;
  isSubmitting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  contactForm: FormGroup;

  constructor(
    private sanitizer: DomSanitizer,
    private formBuilder: FormBuilder,
    private contactService: ContactService
  ) {
    this.contactForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', [Validators.required, Validators.maxLength(200)]],
      message: ['', [Validators.required, Validators.maxLength(2000)]],
    });
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.google.com/maps?q=%231159+National+Road+2,+Khan+Mean+Chey,+Phnom+Penh,+Cambodia&output=embed'
    );
  }

  sendMessage(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.contactService.sendMessage(this.contactForm.getRawValue() as {
      fullName: string;
      email: string;
      subject: string;
      message: string;
    }).pipe(
      finalize(() => this.isSubmitting.set(false))
    ).subscribe({
      next: (response: any) => {
        this.successMessage.set(response?.message || 'Your message has been sent.');
        this.contactForm.reset();
      },
      error: (error) => {
        const message = error?.error?.message ?? error?.error?.error;
        this.errorMessage.set(
          typeof message === 'string' && message.trim()
            ? message
            : 'We could not send your message. Please try again.'
        );
      },
    });
  }
}
