import { Component, computed, input, model, signal } from '@angular/core';
import { IonButton, IonIcon, IonInput, IonNote } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircle, ellipseOutline, eye, eyeOff } from 'ionicons/icons';
import { passwordHint, passwordRules } from '../password-rules';

// Campo de contraseña con el botón para verla u ocultarla (RNF-01). Con showRules muestra
// los requisitos de una contraseña fuerte y los va marcando mientras se escribe.
// El valor se comparte con la página: <app-password-input [(value)]="password" />
@Component({
  selector: 'app-password-input',
  imports: [IonButton, IonIcon, IonInput, IonNote],
  templateUrl: './password-input.html',
  styleUrl: './password-input.css',
})
export class PasswordInput {
  readonly label = input('Contraseña');
  // Para que el gestor de contraseñas del teléfono sepa si debe rellenarla o proponer una nueva
  readonly autocomplete = input<'current-password' | 'new-password'>('current-password');
  readonly showRules = input(false);
  readonly value = model('');

  protected readonly visible = signal(false);
  protected readonly hint = passwordHint;
  protected readonly rules = computed(() =>
    passwordRules.map((rule) => ({ text: rule.text, met: rule.test(this.value()) })),
  );

  constructor() {
    addIcons({ checkmarkCircle, ellipseOutline, eye, eyeOff });
  }

  protected toggle(): void {
    this.visible.update((visible) => !visible);
  }
}
