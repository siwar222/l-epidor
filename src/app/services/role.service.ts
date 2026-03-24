import { inject, computed, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Role } from '../shared/enums/role.enum';

@Injectable({ providedIn: 'root' })
export class RoleService {

  private authService = inject(AuthService);

  userRoles = computed<Role[]>(() => {
    return (this.authService.getUserRoles() ?? []) as Role[];
  });

  hasRole(role: Role): boolean {
    return this.userRoles().includes(role);
  }

  isPlanner(): boolean {
    return this.hasRole(Role.planner);
  }

  isValidator(): boolean {
    return this.hasRole(Role.validator);
  }

  isDirectorValidator(): boolean {
    return this.hasRole(Role.director_validator);
  }

  isDirector(): boolean {
    return this.hasRole(Role.director);
  }

  isViewer(): boolean {
    return this.hasRole(Role.viewer);
  }

  isAdministrator(): boolean {
    return this.hasRole(Role.administrator);
  }

  isSuperAdmin(): boolean {
    const roles = this.userRoles();
    if (!roles || roles.length === 0) return true;

    return !this.standardRoles.some(r => roles.includes(r));
  }

  private readonly standardRoles: Role[] = [
    Role.administrator,
    Role.director,
    Role.planner,
    Role.director_validator,
    Role.validator,
    Role.viewer
  ];

  hasNoRole(): boolean {
    return !this.isPlanner()
        && !this.isDirector()
        && !this.isDirectorValidator()
        && !this.isValidator()
        && !this.isViewer();
  }
}
