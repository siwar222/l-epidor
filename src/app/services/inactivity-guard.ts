import { OnInit, OnDestroy, inject, Directive } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActivityTrackingService } from './activity.tracking.service';
import { TokenCheckService } from './token.check.service';
import { AuthService } from './auth.service';

@Directive()
export abstract class InactivityGuard implements OnInit, OnDestroy {
  protected activityTrackingService = inject(ActivityTrackingService);
  protected tokenCheckService = inject(TokenCheckService);
  protected authService = inject(AuthService);

  private inactivitySubscription: Subscription | null = null;

  ngOnInit(): void {
    this.initializeInactivityGuard();
  }

  ngOnDestroy(): void {
    if (this.inactivitySubscription) {
      this.inactivitySubscription.unsubscribe();
    }
  }

  private initializeInactivityGuard(): void {
    this.inactivitySubscription = this.activityTrackingService.inactivity$.subscribe(
      (isInactive: boolean) => {
        if (isInactive) {
          this.handleInactivityLogout();
        }
      }
    );
  }

  private handleInactivityLogout(): void {
    this.tokenCheckService.stopTokenCheck();
    this.activityTrackingService.stopInactivityCheck();
    this.authService.clearSession();
  }
}
