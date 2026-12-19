import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const t = auth.token;
  if (t) req = req.clone({ setHeaders: { Authorization: `Bearer ${t}` } });
  return next(req).pipe(catchError(e => {
    if (e.status === 401 && auth.isLoggedIn()) auth.logout();
    return throwError(() => e);
  }));
};
