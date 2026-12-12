import { Component, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';
import { EntryTurn, RestaurantDay, RestaurantSettings } from '../admin.models';

@Component({
  selector: 'app-admin-settings-page',
  templateUrl: './admin-settings-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminSettingsPage {
  protected readonly data = inject(AdminApiService);
  protected readonly closureDate = signal('');
  protected readonly closureReason = signal('');
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.data.loadSettings();
    } catch (error: unknown) {
      this.error.set(
        adminApiErrorMessage(error, 'No se pudo cargar la configuración del restaurante.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected updateDayOpen(index: number, event: Event): void {
    const open = (event.target as HTMLInputElement).checked;
    this.data.days.update((days) =>
      days.map((day, dayIndex) =>
        dayIndex === index
          ? { ...day, open, opens: open ? '12:00' : '', closes: open ? '22:00' : '' }
          : day,
      ),
    );
  }

  protected updateDayTime(index: number, field: 'opens' | 'closes', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.data.days.update((days) =>
      days.map((day, dayIndex) => (dayIndex === index ? { ...day, [field]: value } : day)),
    );
  }

  protected updateSetting(field: keyof RestaurantSettings, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value) || value < 0) return;
    this.data.settings.update((settings) =>
      settings ? { ...settings, [field]: value } : settings,
    );
  }

  protected async saveSchedule(): Promise<void> {
    const invalidDay = this.data
      .days()
      .find((day) => day.open && (!day.opens || !day.closes || day.closes <= day.opens));
    if (invalidDay) {
      this.notice.set(
        `Revisa las horas de apertura y cierre del ${invalidDay.label.toLocaleLowerCase('es')}.`,
      );
      return;
    }
    this.error.set('');
    try {
      await this.data.saveSchedule(this.data.days());
      this.notice.set('Horario guardado.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo guardar el horario.'));
    }
  }

  protected updateTurn(index: number, field: keyof EntryTurn, event: Event): void {
    const target = event.target as HTMLInputElement;
    const value: string | number | boolean =
      target.type === 'checkbox'
        ? target.checked
        : target.type === 'number'
          ? Number(target.value)
          : target.value;
    this.data.turns.update((turns) =>
      turns.map((turn, turnIndex) => (turnIndex === index ? { ...turn, [field]: value } : turn)),
    );
  }

  protected async saveTurns(): Promise<void> {
    const invalidTurn = this.data
      .turns()
      .find(
        (turn) =>
          !turn.name.trim() ||
          !turn.starts ||
          !turn.lastEntry ||
          turn.lastEntry < turn.starts ||
          turn.minGuests < 1 ||
          turn.maxGuests > 10 ||
          turn.minGuests > turn.maxGuests,
      );
    if (invalidTurn) {
      this.notice.set(
        'Revisa el nombre, horario o rango de personas de cada turno. El máximo permitido es 10.',
      );
      return;
    }
    this.error.set('');
    try {
      await this.data.saveTurns(this.data.turns());
      this.notice.set('Turnos guardados.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudieron guardar los turnos.'));
    }
  }

  protected async saveRules(): Promise<void> {
    const settings = this.data.settings();
    if (!settings) return;
    if (
      settings.smallGroupDuration < 30 ||
      settings.largeGroupDuration < 30 ||
      settings.minAdvanceHours < 0 ||
      settings.maxAdvanceDays < 1 ||
      settings.clientActiveReservationLimit < 1 ||
      settings.noShowGraceMinutes < 0
    ) {
      this.notice.set('Revisa los parámetros. El límite de reservas activas debe ser al menos 1.');
      return;
    }
    this.error.set('');
    try {
      await this.data.saveRules(settings);
      this.notice.set('Reglas guardadas.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudieron guardar las reglas.'));
    }
  }

  protected updateClosureDate(event: Event): void {
    this.closureDate.set((event.target as HTMLInputElement).value);
  }

  protected updateClosureReason(event: Event): void {
    this.closureReason.set((event.target as HTMLInputElement).value);
  }

  protected async addClosure(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.closureDate() || !this.closureReason().trim()) {
      this.notice.set('Elige una fecha y escribe el motivo del cierre.');
      return;
    }
    this.error.set('');
    try {
      await this.data.addClosure(this.closureDate(), this.closureReason());
      this.closureDate.set('');
      this.closureReason.set('');
      this.notice.set('Día cerrado agregado.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo agregar el cierre.'));
    }
  }

  protected async removeClosure(date: string): Promise<void> {
    this.error.set('');
    try {
      await this.data.removeClosure(date);
      this.notice.set('Cierre eliminado.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo eliminar el cierre.'));
    }
  }
}
