// Lo que devuelve api-mobile. Es solo para clientes: no hay otros roles en la app.
export interface AuthUser {
  id: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  rol: 'cliente';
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

export interface LoginRequest {
  correo: string;
  contrasena: string;
}

export interface ProfileRequest {
  nombre: string;
  telefono: string;
}
