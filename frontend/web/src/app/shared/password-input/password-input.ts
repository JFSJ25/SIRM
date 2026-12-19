import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { passwordHint, passwordRules } from '../password-rules';

// Campo de contraseña con el botón para verla u ocultarla. Con showRules muestra los requisitos
// de una contraseña fuerte y los marca a medida que se escriben. El <input> queda dentro del
// formulario de la página, así que FormData lo lee igual que a los demás campos.
@Component({
  selector: 'app-password-input',
  templateUrl: './password-input.html',
  styleUrl: './password-input.css',
  host: { '(document:reset)': 'onReset($event)' },
})
export class PasswordInput {
  // id del campo, para el <label for> de la página
  readonly inputId = input.required<string>();
  readonly name = input.required<string>();
  readonly autocomplete = input('current-password');
  readonly required = input(true);
  readonly showRules = input(false);

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly visible = signal(false);
  protected readonly value = signal('');
  protected readonly hint = passwordHint;
  protected readonly rules = computed(() =>
    passwordRules.map((rule) => ({ text: rule.text, met: rule.test(this.value()) })),
  );

  protected toggle(): void {
    this.visible.update((visible) => !visible);
  }

  // Al vaciar el formulario (form.reset()) se borran también las marcas y se oculta otra vez
  protected onReset(event: Event): void {
    if ((event.target as Node).contains(this.field().nativeElement)) {
      this.value.set('');
      this.visible.set(false);
    }
  }
}
