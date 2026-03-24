import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';

export interface InactivityConfig {
  thresholdMs: number;
  checkIntervalMs: number;
  debounceMs: number;
}

@Injectable({
  providedIn: 'root'
})
export class AppConfig {
  readonly inactivityConfig: InactivityConfig = environment.inactivityConfig;

  getInactivityThreshold(): number {
    return this.inactivityConfig.thresholdMs;
  }

  getInactivityCheckInterval(): number {
    return this.inactivityConfig.checkIntervalMs;
  }

  getInactivityDebounce(): number {
    return this.inactivityConfig.debounceMs;
  }
}
