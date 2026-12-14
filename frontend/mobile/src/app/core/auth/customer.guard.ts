import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Sin sesión no se entra a las pestañas. api-mobile solo acepta clientes (RF-04),
// así que cualquier sesión guardada es de un cliente.
export const customerGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user() !== null || router.createUrlTree(['/ingresar']);
};
