import { HttpErrorResponse } from '@angular/common/http';

// Los campos tienen el mismo nombre que en la API

export interface Zone {
  id: string;
  nombre: string;
}

export interface TableRequest {
  numero: number;
  capacidad: number;
  zona: string;
}

export interface AdminTable extends TableRequest {
  id: string;
  activa: boolean;
}

// 0 es domingo. Sin horas: cerrado
export interface DaySchedule {
  dia_semana: number;
  apertura: string | null;
  cierre: string | null;
}

export interface ShiftRequest {
  nombre: string;
  hora_inicio: string;
  ultimo_ingreso: string;
  personas_min: number;
  personas_max: number;
  activo: boolean;
}

export interface Shift extends ShiftRequest {
  id: string;
}

export interface Setting {
  clave: string;
  valor: number;
  descripcion: string;
  minimo: number;
  maximo: number;
}

export interface ClosedDate {
  fecha: string;
  motivo: string;
}

interface BlockData {
  fecha_inicio: string;
  fecha_fin: string;
  hora_inicio: string | null; // sin horas: día completo
  hora_fin: string | null;
  motivo: string;
}

export interface BlockRequest extends BlockData {
  mesa_id: string | null; // null: todo el restaurante
}

export interface Block extends BlockData {
  id: string;
  mesa: number | null;
}

export type AccountStatus = 'activo' | 'inactivo';

export interface StaffAccountRequest {
  nombre: string;
  correo: string;
  contrasena?: string; // al editar, solo si se cambia
}

export interface StaffAccount {
  id: string;
  nombre: string;
  correo: string;
  estado: AccountStatus;
}

export type ReportType = 'reservas' | 'ocupacion' | 'cancelaciones';

export interface ReportFilters {
  desde: string;
  hasta: string;
  agrupar: string;
}

export interface ReservationsReportRow {
  periodo: string;
  total: number;
  personas: number;
  completadas: number;
  no_asistio: number;
  canceladas: number;
}

export interface OccupancyReportRow {
  franja: string;
  mesas_ocupadas: number;
  porcentaje_ocupacion: number;
}

export interface CancellationsReportRow {
  fecha: string;
  total: number;
  canceladas: number;
  no_asistio: number;
}

export interface AuditFilters {
  reserva: string;
  usuario: string;
  desde: string;
  hasta: string;
}

type AuditValues = Record<string, string | number | null>;

export interface AuditEntry {
  id: string;
  fecha: string;
  hora: string;
  actor: string;
  accion: string;
  reserva: string;
  valor_anterior: AuditValues | null;
  valor_nuevo: AuditValues | null;
}

// Advertencia antes de desactivar una mesa, bloquear o cerrar una fecha (RF-45)
export interface WarningData {
  mensaje: string;
  reservas: {
    codigo: string;
    nombre_contacto: string;
    telefono_contacto: string;
    fecha: string;
    hora: string;
    personas: number;
    mesa: number;
  }[];
}

// La advertencia llega como un error 409 que trae las reservas. Cualquier otro error: null
export function getReservationsWarning(error: unknown): WarningData | null {
  return error instanceof HttpErrorResponse && Array.isArray(error.error?.reservas)
    ? error.error
    : null;
}

// Contraseña temporal recién asignada (RF-59)
export interface PasswordReset {
  usuario: { nombre: string; correo: string; rol: 'cliente' | 'personal' };
  contrasena: string;
  correo_enviado: boolean;
}
