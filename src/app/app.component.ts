import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { environment } from '../environments/environment';
import { InactivityGuard } from './services/inactivity-guard';
import { RoutingService } from './services/routing.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css'
})
export class AppComponent extends InactivityGuard {
  private titleService = inject(Title);
  private router = inject(Router);
  private routingService = inject(RoutingService);

  authAppUrl = `${environment.authFrontBaseUrl}`;
  private routerSubscription: Subscription | null = null;

  override ngOnInit(): void {
    this.titleService.setTitle("Portail D'application");
    this.initializeRouting();
    super.ngOnInit();
  }

  override ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    super.ngOnDestroy();
  }

  private initializeRouting(): void {
    this.updateLogoLink(this.router.url);

    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const currentUrl = event.urlAfterRedirects.split('?')[0];
      this.updateLogoLink(currentUrl);
    });
  }

  private updateLogoLink(currentUrl: string): void {
    if (currentUrl.startsWith('/agb/')) {
      this.routingService.setLogoLink('');
    } else {
      this.routingService.setLogoLink(this.authAppUrl);
    }
  }
}
