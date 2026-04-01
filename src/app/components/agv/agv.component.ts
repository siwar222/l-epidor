import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';
import{RoleService } from '../../services/role.service';

@Component({
  selector: 'app-agv',
  standalone: true,
  templateUrl: './agv.component.html',
  styleUrl: './agv.component.css',
  imports: [RouterModule, CommonModule]
})
export class AgvComponent {
  roleService = inject (RoleService);

  userId: string | null = null;
  userRole: string | null = null;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.userId = this.authService.getUserId();
    const roles = this.authService.getUserRoles();
    this.userRole = roles.length > 0 ? roles[0] : null;
  }
}
