import { Component, computed, inject, signal } from '@angular/core';
import type { Subscription } from 'rxjs';
import { apiErrorMessage } from '../../../core/api-error';
import { TableSlot } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import {
  addDays,
  formatDate,
  formatPeople,
  statusColors,
  todayInputValue,
} from '../../../shared/format';

// Una o varias franjas seguidas de la misma reserva o del mismo bloqueo
interface Cell {
  slot: TableSlot;
  span: number;
}

// Mesas por franja horaria (RF-41). Solo consulta: las acciones están en Reservas
@Component({
  selector: 'app-table-grid-page',
  templateUrl: './table-grid-page.html',
  styleUrl: './table-grid-page.css',
})
export class TableGridPage {
  private readonly staff = inject(StaffService);
  private request?: Subscription;
  protected readonly date = signal(todayInputValue());
  protected readonly slots = signal<TableSlot[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly addDays = addDays;
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusColors = statusColors;

  // La API devuelve una fila por mesa y franja; aquí se arman las columnas y las filas
  protected readonly times = computed(() => [...new Set(this.slots().map((slot) => slot.hora))]);
  protected readonly rows = computed(() => {
    const rows = new Map<number, Cell[]>();
    for (const slot of this.slots()) {
      const cells = rows.get(slot.mesa) ?? [];
      const last = cells.at(-1);
      if (last && isSameCell(last.slot, slot)) last.span += 1;
      else cells.push({ slot, span: 1 });
      rows.set(slot.mesa, cells);
    }
    return [...rows.values()];
  });

  constructor() {
    this.load();
  }

  protected updateDate(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value) this.setDate(value);
  }

  protected setDate(value: string): void {
    this.date.set(value);
    this.load();
  }

  private load(): void {
    // Si la consulta anterior no terminó, se descarta para que no reemplace a esta
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    this.request = this.staff.getTableGrid(this.date()).subscribe({
      next: (slots) => {
        this.slots.set(slots);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}

// Las franjas libres no se unen: así se distinguen las horas
function isSameCell(a: TableSlot, b: TableSlot): boolean {
  if (a.codigo || b.codigo) return a.codigo === b.codigo;
  return a.bloqueada && b.bloqueada;
}
