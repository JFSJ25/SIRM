import { Component, input, linkedSignal } from '@angular/core';
import { PasswordReset } from '../../../core/admin/admin.models';

// Aviso con la contraseña temporal y el botón para copiarla (RF-59). Lo usan Clientes y Personal
@Component({
  selector: 'app-password-notice',
  templateUrl: './password-notice.html',
})
export class PasswordNotice {
  readonly reset = input.required<PasswordReset>();
  // Resultado de copiar; se borra cuando llega otra contraseña
  protected readonly copyMessage = linkedSignal({ source: this.reset, computation: () => '' });

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.reset().contrasena);
      this.copyMessage.set('Contraseña copiada.');
    } catch {
      // Sin permiso, o en una dirección que no es localhost ni HTTPS
      this.copyMessage.set('No se pudo copiar. Selecciónala y usa Ctrl + C.');
    }
  }
}
