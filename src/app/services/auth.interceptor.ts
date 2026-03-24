import {
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpInterceptorFn
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { ActivityTrackingService } from './activity.tracking.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const authService = inject(AuthService);
  const activityTrackingService = inject(ActivityTrackingService);

  try {
    activityTrackingService.recordApiActivity();
  } catch (error) {
    console.error('Failed to record API activity:', error);
  }

  if (req.url.includes('/auth/logout') || req.url.includes('/token')) {
    const cloned = req.clone({
      setHeaders: {
        'x-api-key': environment.apiKey
      }
    });
    return next(cloned);
  }

  const userId = localStorage.getItem('redirected_userId');

  if (!userId) {
    const cloned = req.clone({
      setHeaders: {
        'x-api-key': environment.apiKey
      }
    });
    return next(cloned);
  }

  return authService.fetchAndStoreTokenOnce(userId).pipe(
    switchMap(() => {
      const token = localStorage.getItem('auth_token');
      const cloned = req.clone({
        setHeaders: {
          Authorization: token ? `Bearer ${token}` : '',
          'x-api-key': environment.apiKey
        }
      });
      return next(cloned);
    }),
    catchError((error) => {
      console.error('Failed to fetch token:', error);
      const token = localStorage.getItem('auth_token');
      const cloned = req.clone({
        setHeaders: {
          Authorization: token ? `Bearer ${token}` : '',
          'x-api-key': environment.apiKey
        }
      });
      return next(cloned);
    })
  );
};
