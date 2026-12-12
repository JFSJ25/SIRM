import { Component, inject, signal, viewChild } from '@angular/core';
import { forkJoin, type Observable } from 'rxjs';
import { DaySchedule, Setting, Shift, ShiftRequest } from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

// Turno vacío para el formulario de uno nuevo
const newShift: Shift = {
  id: '',
  nombre: '',
  hora_inicio: '',
  ultimo_ingreso: '',
  personas_min: 1,
  personas_max: 10,
  activo: true,
};

// Horario semanal, turnos de ingreso y parámetros (RF-46 a RF-48)
@Component({
  selector: 'app-admin-settings-page',
  imports: [ConfirmDialog],
  templateUrl: './admin-settings-page.html',
})
export class AdminSettingsPage {
  private readonly admin = inject(AdminService);
  private readonly dialog = viewChild.required(ConfirmDialog);
  protected readonly days = signal<DaySchedule[]>([]);
  protected readonly shifts = signal<Shift[]>([]);
  protected readonly settings = signal<Setting[]>([]);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  // En la base, 0 es domingo
  protected readonly dayNames = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
  ];

  constructor() {
    this.load();
  }

  // Abre o cierra un día en la pantalla; se guarda con el botón
  protected toggleDay(day: DaySchedule, event: Event): void {
    const open = (event.target as HTMLInputElement).checked;
    const hours = open ? { apertura: '12:00', cierre: '22:00' } : { apertura: null, cierre: null };
    this.days.update((days) =>
      days.map((item) => (item.dia_semana === day.dia_semana ? { ...item, ...hours } : item)),
    );
  }

  // Un día cerrado no tiene campos de hora en el formulario: queda en null
  protected saveSchedule(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const days = this.days().map(({ dia_semana }) => ({
      dia_semana,
      apertura: data.get(`apertura-${dia_semana}`) as string | null,
      cierre: data.get(`cierre-${dia_semana}`) as string | null,
    }));
    this.save(this.admin.saveSchedule(days), 'Horario guardado.', () => this.days.set(days));
  }

  protected addShift(): void {
    this.shifts.update((shifts) => [...shifts.filter((shift) => shift.id), newShift]);
  }

  protected saveShift(shift: Shift, event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const request: ShiftRequest = {
      nombre: String(data.get('nombre')),
      hora_inicio: String(data.get('hora_inicio')),
      ultimo_ingreso: String(data.get('ultimo_ingreso')),
      personas_min: Number(data.get('personas_min')),
      personas_max: Number(data.get('personas_max')),
      activo: data.has('activo'),
    };
    this.save(
      shift.id ? this.admin.updateShift(shift.id, request) : this.admin.createShift(request),
      `Turno ${request.nombre} guardado.`,
      () => this.loadShifts(),
    );
  }

  protected removeShift(shift: Shift): void {
    if (!shift.id) {
      this.shifts.update((shifts) => shifts.filter((item) => item.id));
      return;
    }
    this.dialog().ask(
      {
        title: `¿Eliminar el turno ${shift.nombre}?`,
        text: 'Sus horas dejan de ofrecerse. Las reservas que ya existen no cambian.',
        action: 'Eliminar turno',
      },
      () =>
        this.save(this.admin.deleteShift(shift.id), `Turno ${shift.nombre} eliminado.`, () =>
          this.loadShifts(),
        ),
    );
  }

  protected saveSettings(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const values = Object.fromEntries([...data].map(([key, value]) => [key, Number(value)]));
    this.save(this.admin.saveSettings(values), 'Reglas guardadas.');
  }

  // Solo se actualiza la parte guardada, para no perder lo que se escribe en las otras
  private save(request: Observable<unknown>, message: string, saved?: () => void): void {
    this.notice.set('');
    this.error.set('');
    request.subscribe({
      next: () => {
        this.notice.set(message);
        saved?.();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private loadShifts(): void {
    this.admin.getShifts().subscribe({
      next: (shifts) => this.shifts.set(shifts),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private load(): void {
    forkJoin({
      days: this.admin.getSchedule(),
      shifts: this.admin.getShifts(),
      settings: this.admin.getSettings(),
    }).subscribe({
      next: ({ days, shifts, settings }) => {
        this.days.set(days);
        this.shifts.set(shifts);
        this.settings.set(settings);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
