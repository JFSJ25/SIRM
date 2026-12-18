import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import {
  AccountStatus,
  AdminTable,
  AuditEntry,
  AuditFilters,
  Block,
  BlockRequest,
  CancellationsReportRow,
  ClosedDate,
  DaySchedule,
  OccupancyReportRow,
  ReportFilters,
  ReportType,
  ReservationsReportRow,
  Setting,
  Shift,
  ShiftRequest,
  StaffAccount,
  StaffAccountRequest,
  TableRequest,
  Zone,
} from './admin.models';

// Administración del local. "confirm" repite un cambio después de la advertencia de RF-45
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  getZones(): Observable<Zone[]> {
    return this.http
      .get<{ zonas: Zone[] }>('/api/admin/zonas')
      .pipe(map((response) => response.zonas));
  }

  getTables(): Observable<AdminTable[]> {
    return this.http
      .get<{ mesas: AdminTable[] }>('/api/admin/mesas')
      .pipe(map((response) => response.mesas));
  }

  createTable(request: TableRequest): Observable<unknown> {
    return this.http.post('/api/admin/mesas', request);
  }

  updateTable(id: string, request: TableRequest): Observable<unknown> {
    return this.http.put(`/api/admin/mesas/${id}`, request);
  }

  deleteTable(id: string): Observable<unknown> {
    return this.http.delete(`/api/admin/mesas/${id}`);
  }

  setTableActive(id: string, active: boolean, confirm: boolean): Observable<unknown> {
    return this.http.patch(`/api/admin/mesas/${id}/estado`, { activa: active, confirmar: confirm });
  }

  getSchedule(): Observable<DaySchedule[]> {
    return this.http
      .get<{ horarios: DaySchedule[] }>('/api/admin/horarios')
      .pipe(map((response) => response.horarios));
  }

  saveSchedule(days: DaySchedule[]): Observable<unknown> {
    return this.http.put('/api/admin/horarios', { horarios: days });
  }

  getShifts(): Observable<Shift[]> {
    return this.http
      .get<{ turnos: Shift[] }>('/api/admin/turnos')
      .pipe(map((response) => response.turnos));
  }

  createShift(request: ShiftRequest): Observable<unknown> {
    return this.http.post('/api/admin/turnos', request);
  }

  updateShift(id: string, request: ShiftRequest): Observable<unknown> {
    return this.http.put(`/api/admin/turnos/${id}`, request);
  }

  deleteShift(id: string): Observable<unknown> {
    return this.http.delete(`/api/admin/turnos/${id}`);
  }

  getSettings(): Observable<Setting[]> {
    return this.http
      .get<{ configuracion: Setting[] }>('/api/admin/configuracion')
      .pipe(map((response) => response.configuracion));
  }

  saveSettings(values: Record<string, number>): Observable<unknown> {
    return this.http.put('/api/admin/configuracion', { parametros: values });
  }

  getClosedDates(): Observable<ClosedDate[]> {
    return this.http
      .get<{ fechas: ClosedDate[] }>('/api/admin/fechas-cerradas')
      .pipe(map((response) => response.fechas));
  }

  closeDate(request: ClosedDate, confirm: boolean): Observable<unknown> {
    return this.http.post('/api/admin/fechas-cerradas', { ...request, confirmar: confirm });
  }

  reopenDate(date: string): Observable<unknown> {
    return this.http.delete(`/api/admin/fechas-cerradas/${date}`);
  }

  getBlocks(): Observable<Block[]> {
    return this.http
      .get<{ bloqueos: Block[] }>('/api/admin/bloqueos')
      .pipe(map((response) => response.bloqueos));
  }

  createBlock(request: BlockRequest, confirm: boolean): Observable<unknown> {
    return this.http.post('/api/admin/bloqueos', { ...request, confirmar: confirm });
  }

  deleteBlock(id: string): Observable<unknown> {
    return this.http.delete(`/api/admin/bloqueos/${id}`);
  }

  getStaff(): Observable<StaffAccount[]> {
    return this.http
      .get<{ personal: StaffAccount[] }>('/api/admin/personal')
      .pipe(map((response) => response.personal));
  }

  createStaff(request: StaffAccountRequest): Observable<unknown> {
    return this.http.post('/api/admin/personal', request);
  }

  updateStaff(id: string, request: StaffAccountRequest): Observable<unknown> {
    return this.http.put(`/api/admin/personal/${id}`, request);
  }

  // Personal o cliente
  setAccountStatus(id: string, status: AccountStatus): Observable<unknown> {
    return this.http.patch(`/api/admin/usuarios/${id}/estado`, { estado: status });
  }

  // Personal o cliente (RF-59). Devuelve la contraseña asignada, que viene de configuracion
  resetPassword(id: string): Observable<string> {
    return this.http
      .patch<{ contrasena: string }>(`/api/admin/usuarios/${id}/contrasena`, {})
      .pipe(map((response) => response.contrasena));
  }

  getReservationsReport(filters: ReportFilters): Observable<ReservationsReportRow[]> {
    return this.getReport('reservas', filters);
  }

  getOccupancyReport(filters: ReportFilters): Observable<OccupancyReportRow[]> {
    return this.getReport('ocupacion', filters);
  }

  getCancellationsReport(filters: ReportFilters): Observable<CancellationsReportRow[]> {
    return this.getReport('cancelaciones', filters);
  }

  getReportCsv(type: ReportType, filters: ReportFilters): Observable<Blob> {
    return this.http.get(`/api/admin/reportes/${type}/csv`, {
      params: { ...filters },
      responseType: 'blob',
    });
  }

  getAudit(filters: AuditFilters): Observable<AuditEntry[]> {
    return this.http
      .get<{ auditoria: AuditEntry[] }>('/api/admin/auditoria', { params: { ...filters } })
      .pipe(map((response) => response.auditoria));
  }

  private getReport<Row>(type: ReportType, filters: ReportFilters): Observable<Row[]> {
    return this.http
      .get<{ reporte: Row[] }>(`/api/admin/reportes/${type}`, { params: { ...filters } })
      .pipe(map((response) => response.reporte));
  }
}
