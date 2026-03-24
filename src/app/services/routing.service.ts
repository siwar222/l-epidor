import { Injectable } from '@angular/core';
import { signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RoutingService {
  logoLink = signal<string>('');

  setLogoLink(link: string): void {
    this.logoLink.set(link);
  }
}
