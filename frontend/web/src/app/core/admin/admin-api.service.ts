import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  AdminTable,
  AdminReservation,
  AdminReservationStatus,
  Closure,
  EntryTurn,
  RestaurantDay,
  RestaurantSettings,
  StaffAccount,
  TableBlock,
} from '../../pages/admin/admin.models';

interface ReservationDto {
  id?: string;
  codigo: string;
  nombre_contacto: string;
  telefono_contacto: string;
  fecha: string;
  hora: string;
  personas: number;
  mesa: number;
  zona: 'Interior' | 'Terraza';
  estado: AdminReservationStatus;
  origen: 'cliente' | 'telefono' | 'presencial';
}

interface ReservationListResponse {
  reservas: ReservationDto[];
}

interface OverviewResponse {
  metricas: {
    reservas_activas_hoy: number;
    comensales_hoy: number;
    pendientes_hoy: number;
    mesas_activas: number;
    total_mesas: number;
    plazas_activas: number;
  };
  agenda: ReservationDto[];
}

interface AuditDto {
  id: string;
  fecha: string;
  hora: string;
  actor: string;
  accion: string;
  referencia: string;
  detalle: string;
}

interface AuditResponse {
  auditoria: AuditDto[];
}

interface AdminTableDto {
  id: number;
  numero: number;
  capacidad: number;
  zona: 'Interior' | 'Terraza';
  activa: boolean;
}

interface TableBlockDto {
  id: number;
  numero_mesa: number;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string;
}

interface AdminSettingsDto {
  horarios: Array<{
    dia: string;
    abierto: boolean;
    apertura: string | null;
    cierre: string | null;
  }>;
  turnos: Array<{
    id: number;
    nombre: string;
    inicio: string;
    ultimo_ingreso: string;
    personas_min: number;
    personas_max: number;
    activo: boolean;
  }>;
  reglas: {
    duracion_grupo_pequeno: number;
    duracion_grupo_grande: number;
    anticipacion_minima_horas: number;
    anticipacion_maxima_dias: number;
    limite_reservas_activas_cliente: number;
    tolerancia_llegada_minutos: number;
  };
  cierres: Array<{ fecha: string; motivo: string }>;
}

interface StaffDto {
  id: number;
  nombre: string;
  correo: string;
  activo: boolean;
}

export interface AdminReservationFilters {
  fecha: string;
  estado: string;
  zona: string;
  q: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  readonly reservations = signal<AdminReservation[]>([]);
  readonly reportReservations = signal<AdminReservation[]>([]);
  readonly auditEntries = signal<
    Array<{
      id: string;
      date: string;
      time: string;
      actor: string;
      action: string;
      reference: string;
      detail: string;
    }>
  >([]);
  readonly activeReservations = signal<AdminReservation[]>([]);
  readonly activeReservationCount = signal(0);
  readonly todayGuestCount = signal(0);
  readonly pendingCount = signal(0);
  readonly activeTableCount = signal(0);
  readonly totalTableCount = signal(0);
  readonly activeSeatCount = signal(0);
  readonly occupancyPercent = computed(() => {
    const seats = this.activeSeatCount();
    return seats ? Math.round((this.todayGuestCount() / seats) * 100) : 0;
  });
  readonly loadingReservations = signal(false);
  readonly tables = signal<AdminTable[]>([]);
  readonly tableBlocks = signal<TableBlock[]>([]);
  readonly days = signal<RestaurantDay[]>([]);
  readonly turns = signal<EntryTurn[]>([]);
  readonly settings = signal<RestaurantSettings | null>(null);
  readonly closures = signal<Closure[]>([]);
  readonly staff = signal<StaffAccount[]>([]);
  readonly activeTables = computed(() => this.tables().filter((table) => table.active));
  readonly interiorTableCount = computed(
    () => this.tables().filter((table) => table.zone === 'Interior').length,
  );
  readonly terraceTableCount = computed(
    () => this.tables().filter((table) => table.zone === 'Terraza').length,
  );
  readonly activeStaffCount = computed(
    () => this.staff().filter((account) => account.active).length,
  );

  async loadReservations(filters: AdminReservationFilters): Promise<void> {
    this.loadingReservations.set(true);
    try {
      let params = new HttpParams()
        .set('estado', filters.estado || 'activas')
        .set('zona', filters.zona || 'todas');
      if (filters.fecha) params = params.set('fecha', filters.fecha);
      if (filters.q.trim()) params = params.set('q', filters.q.trim());
      const result = await firstValueFrom(
        this.http.get<ReservationListResponse>('/api/admin/reservations', { params }),
      );
      this.reservations.set(result.reservas.map(mapReservation));
    } finally {
      this.loadingReservations.set(false);
    }
  }

  async loadOverview(): Promise<void> {
    const response = await firstValueFrom(this.http.get<OverviewResponse>('/api/admin/overview'));
    this.activeReservations.set(response.agenda.map(mapReservation));
    this.activeReservationCount.set(response.metricas.reservas_activas_hoy);
    this.todayGuestCount.set(response.metricas.comensales_hoy);
    this.pendingCount.set(response.metricas.pendientes_hoy);
    this.activeTableCount.set(response.metricas.mesas_activas);
    this.totalTableCount.set(response.metricas.total_mesas);
    this.activeSeatCount.set(response.metricas.plazas_activas);
  }

  async updateReservationStatus(
    id: string | number,
    status: AdminReservationStatus,
  ): Promise<void> {
    await firstValueFrom(
      this.http.patch(`/api/admin/reservations/${encodeURIComponent(String(id))}/status`, {
        estado: status,
      }),
    );
  }

  async loadReports(days: number): Promise<void> {
    const params = new HttpParams().set('dias', days);
    const response = await firstValueFrom(
      this.http.get<ReservationListResponse>('/api/admin/reports', { params }),
    );
    this.reportReservations.set(response.reservas.map(mapReservation));
  }

  async loadAudit(): Promise<void> {
    const response = await firstValueFrom(this.http.get<AuditResponse>('/api/admin/audit'));
    this.auditEntries.set(
      response.auditoria.map((entry) => ({
        id: entry.id,
        date: entry.fecha,
        time: entry.hora,
        actor: entry.actor,
        action: entry.accion,
        reference: entry.referencia,
        detail: entry.detalle,
      })),
    );
  }

  async loadTables(): Promise<void> {
    const response = await firstValueFrom(
      this.http.get<{ mesas: AdminTableDto[] }>('/api/admin/tables'),
    );
    this.tables.set(
      response.mesas.map((table) => ({
        id: table.id,
        number: table.numero,
        capacity: table.capacidad,
        zone: table.zona,
        active: table.activa,
      })),
    );
  }

  async createTable(capacity: number, zone: 'Interior' | 'Terraza'): Promise<void> {
    await firstValueFrom(this.http.post('/api/admin/tables', { capacidad: capacity, zona: zone }));
    await this.loadTables();
  }

  async setTableActive(id: number, active: boolean): Promise<void> {
    await firstValueFrom(this.http.patch(`/api/admin/tables/${id}/status`, { activa: active }));
    this.tables.update((tables) =>
      tables.map((table) => (table.id === id ? { ...table, active } : table)),
    );
  }

  async loadTableBlocks(): Promise<void> {
    const response = await firstValueFrom(
      this.http.get<{ bloqueos: TableBlockDto[] }>('/api/admin/table-blocks'),
    );
    this.tableBlocks.set(
      response.bloqueos.map((block) => ({
        id: block.id,
        tableNumber: block.numero_mesa,
        from: block.fecha_inicio,
        to: block.fecha_fin,
        reason: block.motivo,
      })),
    );
  }

  async addTableBlock(
    tableNumber: number,
    from: string,
    to: string,
    reason: string,
  ): Promise<void> {
    await firstValueFrom(
      this.http.post('/api/admin/table-blocks', {
        numero_mesa: tableNumber,
        fecha_inicio: from,
        fecha_fin: to,
        motivo: reason,
      }),
    );
    await this.loadTableBlocks();
  }

  async removeTableBlock(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`/api/admin/table-blocks/${id}`));
    this.tableBlocks.update((blocks) => blocks.filter((block) => block.id !== id));
  }

  async loadSettings(): Promise<void> {
    const response = await firstValueFrom(this.http.get<AdminSettingsDto>('/api/admin/settings'));
    this.days.set(
      response.horarios.map((day) => ({
        day: day.dia,
        label: dayLabel(day.dia),
        open: day.abierto,
        opens: day.apertura ?? '',
        closes: day.cierre ?? '',
      })),
    );
    this.turns.set(
      response.turnos.map((turn) => ({
        id: turn.id,
        name: turn.nombre,
        starts: turn.inicio,
        lastEntry: turn.ultimo_ingreso,
        minGuests: turn.personas_min,
        maxGuests: turn.personas_max,
        active: turn.activo,
      })),
    );
    this.settings.set({
      smallGroupDuration: response.reglas.duracion_grupo_pequeno,
      largeGroupDuration: response.reglas.duracion_grupo_grande,
      minAdvanceHours: response.reglas.anticipacion_minima_horas,
      maxAdvanceDays: response.reglas.anticipacion_maxima_dias,
      clientActiveReservationLimit: response.reglas.limite_reservas_activas_cliente,
      noShowGraceMinutes: response.reglas.tolerancia_llegada_minutos,
    });
    this.closures.set(
      response.cierres.map((closure, index) => ({
        id: index + 1,
        date: closure.fecha,
        reason: closure.motivo,
      })),
    );
  }

  async saveSchedule(days: RestaurantDay[]): Promise<void> {
    await firstValueFrom(
      this.http.put('/api/admin/settings/schedule', {
        dias: days.map((day) => ({
          dia: day.day,
          abierto: day.open,
          apertura: day.open ? day.opens : null,
          cierre: day.open ? day.closes : null,
        })),
      }),
    );
    this.days.set(days);
  }

  async saveTurns(turns: EntryTurn[]): Promise<void> {
    const response = await firstValueFrom(
      this.http.put<{
        turnos: AdminSettingsDto['turnos'];
      }>('/api/admin/settings/turns', {
        turnos: turns.map((turn) => ({
          nombre: turn.name,
          inicio: turn.starts,
          ultimo_ingreso: turn.lastEntry,
          personas_min: turn.minGuests,
          personas_max: turn.maxGuests,
          activo: turn.active,
        })),
      }),
    );
    this.turns.set(
      response.turnos.map((turn) => ({
        id: turn.id,
        name: turn.nombre,
        starts: turn.inicio,
        lastEntry: turn.ultimo_ingreso,
        minGuests: turn.personas_min,
        maxGuests: turn.personas_max,
        active: turn.activo,
      })),
    );
  }

  async saveRules(settings: RestaurantSettings): Promise<void> {
    await firstValueFrom(
      this.http.put('/api/admin/settings/rules', {
        duracion_grupo_pequeno: settings.smallGroupDuration,
        duracion_grupo_grande: settings.largeGroupDuration,
        anticipacion_minima_horas: settings.minAdvanceHours,
        anticipacion_maxima_dias: settings.maxAdvanceDays,
        limite_reservas_activas_cliente: settings.clientActiveReservationLimit,
        tolerancia_llegada_minutos: settings.noShowGraceMinutes,
      }),
    );
    this.settings.set(settings);
  }

  async addClosure(date: string, reason: string): Promise<void> {
    await firstValueFrom(
      this.http.post('/api/admin/settings/closures', {
        fecha: date,
        motivo: reason,
      }),
    );
    this.closures.update((closures) => [
      ...closures,
      {
        id: Math.max(0, ...closures.map((closure) => closure.id)) + 1,
        date,
        reason: reason.trim(),
      },
    ]);
  }

  async removeClosure(date: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`/api/admin/settings/closures/${encodeURIComponent(date)}`),
    );
    this.closures.update((closures) => closures.filter((closure) => closure.date !== date));
  }

  async loadStaff(): Promise<void> {
    const response = await firstValueFrom(
      this.http.get<{ personal: StaffDto[] }>('/api/admin/staff'),
    );
    this.staff.set(
      response.personal.map((staff) => ({
        id: staff.id,
        name: staff.nombre,
        email: staff.correo,
        active: staff.activo,
      })),
    );
  }

  async createStaff(name: string, email: string, password: string): Promise<void> {
    await firstValueFrom(
      this.http.post('/api/admin/staff', {
        nombre: name,
        correo: email,
        contrasena: password,
      }),
    );
    await this.loadStaff();
  }

  async setStaffActive(id: number, active: boolean): Promise<void> {
    await firstValueFrom(this.http.patch(`/api/admin/staff/${id}/status`, { activa: active }));
    this.staff.update((staff) =>
      staff.map((account) => (account.id === id ? { ...account, active } : account)),
    );
  }
}

function mapReservation(row: ReservationDto): AdminReservation {
  return {
    id: row.id ?? row.codigo,
    code: row.codigo,
    guestName: row.nombre_contacto,
    email: '',
    phone: row.telefono_contacto,
    date: row.fecha,
    time: row.hora,
    guests: row.personas,
    tableNumber: row.mesa,
    zone: row.zona,
    status: row.estado,
    origin: row.origen,
  };
}

export function adminApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse && typeof error.error?.error?.mensaje === 'string') {
    return error.error.error.mensaje;
  }
  return fallback;
}

function dayLabel(day: string): string {
  const labels: Record<string, string> = {
    lunes: 'Lunes',
    martes: 'Martes',
    miercoles: 'Miércoles',
    jueves: 'Jueves',
    viernes: 'Viernes',
    sabado: 'Sábado',
    domingo: 'Domingo',
  };
  return labels[day] ?? day;
}
