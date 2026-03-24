import { Injectable, inject, NgZone, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AppConfig } from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class ActivityTrackingService implements OnDestroy {
  private router = inject(Router);
  private ngZone = inject(NgZone);
  private appConfig = inject(AppConfig);

  private lastActivityTime = new Date().getTime();
  private inactivityTimeout: ReturnType<typeof setInterval> | null = null;
  private inactivityThreshold = this.appConfig.getInactivityThreshold();

  private activitySubject = new Subject<void>();
  private inactivitySubject = new BehaviorSubject<boolean>(false);
  private routerSubscription: Subscription | null = null;

  private eventListeners: { event: string, handler: EventListener }[] = [];

  readonly activity$: Observable<void> = this.activitySubject.asObservable();
  readonly inactivity$: Observable<boolean> = this.inactivitySubject.asObservable();

  constructor() {
    this.initializeActivityTracking();
    this.startInactivityCheck();
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    this.removeEventListeners();
    this.stopInactivityCheck();
  }

  private initializeActivityTracking(): void {
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.recordActivity('navigation');
    });

    this.ngZone.runOutsideAngular(() => {
      const events = ['click', 'keypress', 'scroll', 'mousemove', 'touchstart'];

      events.forEach(event => {
        const handler = () => this.recordActivity(event);
        document.addEventListener(event, handler, { passive: true });
        this.eventListeners.push({ event, handler });
      });
    });
  }

  private removeEventListeners(): void {
    this.eventListeners.forEach(({ event, handler }) => {
      document.removeEventListener(event, handler);
    });
    this.eventListeners = [];
  }

  recordActivity(source: string = 'user'): void {
    const now = new Date().getTime();
    const timeSinceLastActivity = now - this.lastActivityTime;

    if (timeSinceLastActivity > this.appConfig.getInactivityDebounce()) {
      this.lastActivityTime = now;
      this.inactivitySubject.next(false);
      this.activitySubject.next();
    }
  }

  recordApiActivity(): void {
    this.recordActivity('api');
  }

  isInactive(): boolean {
    const now = new Date().getTime();
    const inactiveTime = now - this.lastActivityTime;
    return inactiveTime >= this.inactivityThreshold;
  }

  getTimeRemainingBeforeInactivity(): number {
    const now = new Date().getTime();
    const inactiveTime = now - this.lastActivityTime;
    const remaining = Math.max(0, this.inactivityThreshold - inactiveTime);
    return Math.floor(remaining / 1000);
  }

  setInactivityThreshold(milliseconds: number): void {
    this.inactivityThreshold = milliseconds;
  }

  resetActivity(): void {
    this.lastActivityTime = new Date().getTime();
    this.inactivitySubject.next(false);
  }

  private startInactivityCheck(): void {
    this.inactivityTimeout = setInterval(() => {
      const isInactive = this.isInactive();
      this.inactivitySubject.next(isInactive);
    }, this.appConfig.getInactivityCheckInterval());
  }

  stopInactivityCheck(): void {
    if (this.inactivityTimeout !== null) {
      clearInterval(this.inactivityTimeout);
      this.inactivityTimeout = null;
    }
  }

  getLastActivityTime(): Date {
    return new Date(this.lastActivityTime);
  }
}
