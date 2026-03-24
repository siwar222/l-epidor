import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TokenCheckService {
  private authService = inject(AuthService);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.startTokenCheck();
  }

  private startTokenCheck(): void {
    this.intervalId = setInterval(() => {
      try {
        this.authService.checkTokenValidity();
      } catch (error) {
        console.error('Token check failed:', error);
      }
    }, 60000);
  }

  stopTokenCheck(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
