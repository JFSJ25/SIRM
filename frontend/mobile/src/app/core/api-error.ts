import { HttpErrorResponse } from '@angular/common/http';

// api-mobile responde los errores como { mensaje }, ya en español y listo para mostrar
export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && typeof error.error?.mensaje === 'string') {
    return error.error.mensaje;
  }
  return 'No se pudo conectar con el servidor. Intenta de nuevo.';
}
