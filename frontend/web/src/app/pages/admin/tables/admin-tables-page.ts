import { Component, inject, signal } from '@angular/core';
import { forkJoin, type Observable } from 'rxjs';
import {
  AdminTable,
  getReservationsWarning,
  WarningData,
  Zone,
} from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { formatPeople } from '../../../shared/format';
import { ReservationsWarning } from '../reservations-warning/reservations-warning';

// Crear, editar, desactivar y eliminar mesas (RF-42 a RF-45)
@Component({
  selector: 'app-admin-tables-page',
  imports: [ReservationsWarning],
  templateUrl: './admin-tables-page.html',
})
export class AdminTablesPage {
  private readonly admin = inject(AdminService);
  protected readonly tables = signal<AdminTable[]>([]);
  protected readonly zones = signal<Zone[]>([]);
  // Mesa del formulario: 'new' al crear, null si está cerrado
  protected readonly editing = signal<AdminTable | 'new' | null>(null);
  // Mesa que espera confirmación para desactivarse
  protected readonly pending = signal<{ table: AdminTable; warning: WarningData } | null>(null);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly formatPeople = formatPeople;

  constructor() {
    this.load();
  }

  protected openForm(table: AdminTable | 'new'): void {
    this.clearMessages();
    this.editing.set(table);
  }

  // Datos con los que empieza el formulario
  protected formValues(): Partial<AdminTable> {
    const table = this.editing();
    return table === 'new' || table === null ? {} : table;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const request = {
      numero: Number(data.get('numero')),
      capacidad: Number(data.get('capacidad')),
      zona: String(data.get('zona')),
    };
    const table = this.editing();
    if (table === 'new') {
      this.save(this.admin.createTable(request), `Mesa ${request.numero} creada.`);
    } else if (table) {
      this.save(this.admin.updateTable(table.id, request), `Mesa ${request.numero} modificada.`);
    }
  }

  // La primera vez sin confirmar: si hay reservas futuras, la API responde la advertencia
  protected toggleActive(table: AdminTable, confirm = false): void {
    this.clearMessages();
    this.admin.setTableActive(table.id, !table.activa, confirm).subscribe({
      next: () => {
        this.notice.set(`Mesa ${table.numero} ${table.activa ? 'desactivada' : 'activada'}.`);
        this.load();
      },
      error: (error: unknown) => {
        const warning = getReservationsWarning(error);
        if (warning) this.pending.set({ table, warning });
        else this.error.set(apiErrorMessage(error));
      },
    });
  }

  protected remove(table: AdminTable): void {
    if (!confirm(`¿Eliminar la mesa ${table.numero}?`)) return;
    this.save(this.admin.deleteTable(table.id), `Mesa ${table.numero} eliminada.`);
  }

  private save(request: Observable<unknown>, message: string): void {
    this.clearMessages();
    request.subscribe({
      next: () => {
        this.editing.set(null);
        this.notice.set(message);
        this.load();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
    this.pending.set(null);
  }

  private load(): void {
    forkJoin({ tables: this.admin.getTables(), zones: this.admin.getZones() }).subscribe({
      next: ({ tables, zones }) => {
        this.tables.set(tables);
        this.zones.set(zones);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
