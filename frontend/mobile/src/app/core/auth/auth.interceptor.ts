import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { apiUrl } from '../api';
import { AuthService } from './auth.service';

// Agrega el token a cada petición. Un 401 con sesión abierta significa que el token venció
// (dura 7 días) o que la cuenta se desactivó: se cierra la sesión y se vuelve al ingreso.
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.accessToken;
  // Al ingresar, un 401 es solo una contraseña incorrecta
  if (!token || !request.url.startsWith(apiUrl) || request.url === `${apiUrl}/auth/ingresar`) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: unknown) => {
      // Si dos peticiones reciben 401 a la vez, solo la primera vuelve al ingreso
      if (error instanceof HttpErrorResponse && error.status === 401 && auth.accessToken) {
        auth.logout();
        void router.navigate(['/ingresar'], { queryParams: { expired: true } });
      }
      return throwError(() => error);
    }),
  );
};
