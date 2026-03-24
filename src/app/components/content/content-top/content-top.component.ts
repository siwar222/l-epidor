import { Component, HostListener, ElementRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ExportService } from '../../../services/export.service';
import { RoutingService } from '../../../services/routing.service';
import { CommonModule } from '@angular/common';
import { RoleService } from '../../../services/role.service';

@Component({
  selector: 'app-content-top',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './content-top.component.html',
  styleUrl: './content-top.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContentTopComponent {
  roleService = inject(RoleService);
  exportService = inject(ExportService);
  routingService = inject(RoutingService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private el = inject(ElementRef);

  title = "Application Gestion Visites";
  userName: string | null = null;
  isMenuOpen = false;

  get logoLink(): string {
    return this.routingService.logoLink();
  }

  menuItems = [
    { label: 'Accueil', path: '/', icon: 'bi-house', visible: true },
    {
      label: 'Gestion Sessions',
      path: '/agb/session',
      icon: 'bi-calendar2-check',
      visible: this.roleService.isDirectorValidator()
    },
    {
      label: 'Configuration Directions',
      path: '/agb/direction',
      icon: 'bi-diagram-3-fill',
      visible: this.roleService.isDirectorValidator()
    },
    {
      label: 'Gestion Nature Investissement',
      path: '/agb/investment-nature',
      icon: 'bi-flag',
      visible: this.roleService.isDirectorValidator()
    },
    {
      label: 'Gestion Objet Investissement',
      path: '/agb/investment-object',
      icon: 'bi-cash',
      visible: this.roleService.isDirectorValidator()
    },
    { label: 'Configuration Projets', path: '/agb/project', icon: 'bi-kanban', visible: this.roleService.isDirectorValidator() || this.roleService.isDirector() },
    { label: 'Gestion Délégation', path: '/agb/planner', icon: 'bi-person-gear', visible: this.roleService.isDirectorValidator() || this.roleService.isDirector() },
    { label: 'Gestion Budget CAPEX', path: '/agb/capex-budget', icon: 'bi-bank', visible: true },
    { label: 'Gestion Budget OPEX', path: '/agb/opex-budget', icon: 'bi-bank2', visible: true },
  ];

  get visibleMenuItems() {
    return this.menuItems.filter(item => item.visible !== false);
  }

  constructor() {
    this.userName = this.authService.getUserName();
  }

  get menuRoutes(): string[] {
    return this.menuItems.map(item => item.path);
  }

  logout(): void {
    this.authService.clearSession();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  downloadExport(id: string): void {
    this.exportService.downloadJob(id);
  }

  dismissExport(id: string): void {
    this.exportService.dismiss(id);
  }

  navigateFromLogo(event: Event): void {
    event.preventDefault();
    if (this.logoLink) {
      window.location.href = this.logoLink;
    } else {
      this.router.navigate(['/agb']);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const clickedInside = this.el.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.isMenuOpen = false;
    }
  }
}
