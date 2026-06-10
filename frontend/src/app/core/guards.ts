import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from './auth.service';

export const authGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.session().loggedIn ? true : router.createUrlTree(['/login']);
};

export const adminGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.session().loggedIn && auth.isAdmin() ? true : router.createUrlTree(['/']);
};
