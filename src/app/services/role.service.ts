import { inject, computed, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Role } from '../shared/enums/role.enum';

@Injectable({ providedIn: 'root' })
export class RoleService {

  private authService = inject(AuthService);

  userRoles = computed<string[]>(() => {
    return (this.authService.getUserRoles() ?? []).map(r => r.toLowerCase());
  });

  hasRole(role: Role): boolean {
    return this.userRoles().includes(role.toLowerCase());
  }

  isSuperAdmin(): boolean {
    return this.hasRole(Role.super_admin);
  }

  isAdministrator(): boolean {
    return this.hasRole(Role.administrator);
  }

  isDirector(): boolean {
    return this.hasRole(Role.director);
  }

  isSecurityGuard(): boolean {
    return this.hasRole(Role.security_guard);
  }

  isManager(): boolean {
    return this.hasRole(Role.Manager);
  }

  isSecurityManager(): boolean {
    return this.hasRole(Role.Security_Manager);
  }

  hasNoRole(): boolean {
    return !Object.values(Role).some(r => this.hasRole(r as Role));
  }
}