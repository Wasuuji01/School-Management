import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../core/services/auth.service';
import { NAVIGATION_ITEMS, NavItem } from '../navigation.config';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule
  ],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly schoolName = environment.schoolName;
  readonly currentUser = this.authService.currentUser;
  readonly isSidebarCollapsed = signal(false);

  // Filter navigation items by user role / permissions
  readonly permittedNavItems = computed(() => {
    return NAVIGATION_ITEMS.filter(item => {
      if (item.roles && !this.authService.hasAnyRole(item.roles)) {
        return false;
      }
      if (item.permission && !this.authService.hasPermission(item.permission)) {
        return false;
      }
      return true;
    });
  });

  toggleSidebar(): void {
    this.isSidebarCollapsed.update(val => !val);
  }

  logout(): void {
    this.authService.logout();
  }
}
