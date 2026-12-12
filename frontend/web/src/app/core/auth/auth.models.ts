export type UserRole = 'cliente' | 'personal' | 'administrador';

export interface AuthUser {
  id: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  rol: UserRole;
  estado: 'activo' | 'inactivo';
  creado_en?: string;
}

export interface AuthSession {
  usuario: AuthUser;
  token: string;
}

export interface RegisterRequest {
  nombre: string;
  correo: string;
  telefono: string;
  contrasena: string;
}

export interface ProfileRequest {
  nombre: string;
  telefono: string;
}

export interface LoginRequest {
  correo: string;
  contrasena: string;
}
