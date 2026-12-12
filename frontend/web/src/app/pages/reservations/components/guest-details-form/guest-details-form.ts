import { Component, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../../../core/auth/auth.service';
import { GuestDetails } from '../../reservation.models';

@Component({
  selector: 'app-guest-details-form',
  templateUrl: './guest-details-form.html',
  styleUrl: './guest-details-form.css',
})
export class GuestDetailsForm {
  private readonly auth = inject(AuthService);
  readonly submitting = input(false);
  readonly submitted = output<GuestDetails>();
  protected readonly name = signal(this.auth.user()?.nombre ?? '');
  protected readonly email = signal(this.auth.user()?.correo ?? '');
  protected readonly phone = signal(this.auth.user()?.telefono ?? '');
  protected readonly notes = signal('');

  protected updatePhone(event: Event): void {
    this.phone.set((event.target as HTMLInputElement).value);
  }

  protected updateNotes(event: Event): void {
    this.notes.set((event.target as HTMLTextAreaElement).value);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.emit({
      name: this.name().trim(),
      email: this.email().trim(),
      phone: this.phone().trim(),
      notes: this.notes().trim(),
    });
  }
}
