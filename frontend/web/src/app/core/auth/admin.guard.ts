import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();
  if (user?.rol === 'administrador') return true;
  return user
    ? router.createUrlTree(['/'])
    : router.createUrlTree(['/ingresar'], { queryParams: { returnUrl: state.url } });
};
