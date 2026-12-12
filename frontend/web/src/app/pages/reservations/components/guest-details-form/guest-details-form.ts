import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';

// Muestra los datos de la cuenta y pide solo las observaciones
@Component({
  selector: 'app-guest-details-form',
  imports: [RouterLink],
  templateUrl: './guest-details-form.html',
})
export class GuestDetailsForm {
  protected readonly user = inject(AuthService).user;
  readonly submitting = input(false);
  readonly submitted = output<string>();
  protected readonly notes = signal('');

  protected updateNotes(event: Event): void {
    this.notes.set((event.target as HTMLTextAreaElement).value);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.emit(this.notes().trim());
  }
}
