import { Component, inject, signal } from '@angular/core';
import { forkJoin, type Observable } from 'rxjs';
import {
  AdminTable,
  Block,
  ClosedDate,
  getReservationsWarning,
  WarningData,
} from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { formatDate, todayInputValue } from '../../../shared/format';
import { ReservationsWarning } from '../reservations-warning/reservations-warning';

// Fechas cerradas (RF-49) y bloqueos de una mesa o de todo el restaurante (RF-50)
@Component({
  selector: 'app-admin-closures-page',
  imports: [ReservationsWarning],
  templateUrl: './admin-closures-page.html',
})
export class AdminClosuresPage {
  private readonly admin = inject(AdminService);
  protected readonly today = todayInputValue();
  protected readonly closedDates = signal<ClosedDate[]>([]);
  protected readonly blocks = signal<Block[]>([]);
  protected readonly tables = signal<AdminTable[]>([]);
  // Advertencia de RF-45 y lo que se hace si se acepta
  protected readonly pending = signal<{ warning: WarningData; confirm: () => void } | null>(null);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly formatDate = formatDate;

  constructor() {
    this.load();
  }

  // La primera vez se envía sin confirmar: si hay reservas futuras, la API responde la advertencia
  protected closeDate(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const request = { fecha: String(data.get('fecha')), motivo: String(data.get('motivo')) };
    const send = (confirm: boolean) =>
      this.save(this.admin.closeDate(request, confirm), 'Fecha cerrada.', form, () => send(true));
    send(false);
  }

  protected createBlock(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    // Un campo vacío es null: todo el restaurante o día completo
    const optional = (field: string) => String(data.get(field) ?? '') || null;
    const request = {
      mesa_id: optional('mesa_id'),
      fecha_inicio: String(data.get('fecha_inicio')),
      fecha_fin: String(data.get('fecha_fin')),
      hora_inicio: optional('hora_inicio'),
      hora_fin: optional('hora_fin'),
      motivo: String(data.get('motivo')),
    };
    const send = (confirm: boolean) =>
      this.save(this.admin.createBlock(request, confirm), 'Bloqueo creado.', form, () =>
        send(true),
      );
    send(false);
  }

  protected reopenDate(date: string): void {
    this.save(this.admin.reopenDate(date), 'La fecha vuelve a estar abierta.');
  }

  protected removeBlock(id: string): void {
    this.save(this.admin.deleteBlock(id), 'Bloqueo eliminado.');
  }

  // Al guardar limpia el formulario. "retry" repite la petición con la confirmación
  private save(
    request: Observable<unknown>,
    message: string,
    form?: HTMLFormElement,
    retry?: () => void,
  ): void {
    this.notice.set('');
    this.error.set('');
    this.pending.set(null);
    request.subscribe({
      next: () => {
        form?.reset();
        this.notice.set(message);
        this.load();
      },
      error: (error: unknown) => {
        const warning = getReservationsWarning(error);
        if (warning && retry) this.pending.set({ warning, confirm: retry });
        else this.error.set(apiErrorMessage(error));
      },
    });
  }

  private load(): void {
    forkJoin({
      closedDates: this.admin.getClosedDates(),
      blocks: this.admin.getBlocks(),
      tables: this.admin.getTables(),
    }).subscribe({
      next: ({ closedDates, blocks, tables }) => {
        this.closedDates.set(closedDates);
        this.blocks.set(blocks);
        this.tables.set(tables);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
