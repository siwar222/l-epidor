import { Injectable } from '@angular/core';
import {
  CanActivate,
  CanActivateChild,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot
} from '@angular/router';
import { AuthService } from './auth.service';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {

    const routeUserId = this.getUserIdFromSnapshot(next);
    const storedUserId = localStorage.getItem('redirected_userId');

    const userId = routeUserId ?? storedUserId;

    if (!userId) {
      this.authService.redirectToLogin();
      return of(false);
    }

    if (routeUserId) {
      localStorage.setItem('redirected_userId', routeUserId);
    }

    return this.authService.fetchAndStoreTokenOnce(userId).pipe(
      map(success => {
        if (success) {
          return true;
        }

        this.authService.redirectToLogin();
        return false;
      }),
      catchError(() => {
        this.authService.redirectToLogin();
        return of(false);
      })
    );
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.canActivate(childRoute, state);
  }

  private getUserIdFromSnapshot(route: ActivatedRouteSnapshot): string | null {
    if (route.paramMap.has('userId')) {
      return route.paramMap.get('userId');
    }

    for (const child of route.children) {
      const userId = this.getUserIdFromSnapshot(child);
      if (userId) {
        return userId;
      }
    }

    return null;
  }
}
