import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, tap } from 'rxjs';
import { User, UserRole } from '../models/user.model';
import { StorageService } from './storage.service';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Signals for fine-grained reactive state
  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly userRoles = computed(() => this.currentUser()?.roles.map(r => r.code) || []);
  readonly userPermissions = computed(() => this.currentUser()?.permissions || []);

  constructor(
    private router: Router,
    private storage: StorageService
  ) {
    this.restoreSession();
  }

  private restoreSession(): void {
    const savedUser = this.storage.getItem<User>('sms_current_user');
    const token = this.storage.getToken();
    if (savedUser && token) {
      this.currentUser.set(savedUser);
    }
  }

  hasRole(role: UserRole): boolean {
    return this.userRoles().includes(role);
  }

  hasAnyRole(roles: UserRole[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  hasPermission(permission: string): boolean {
    // Admin always has all permissions
    if (this.hasRole('ROLE_ADMIN')) {
      return true;
    }
    return this.userPermissions().includes(permission);
  }

  login(credentials: { identifier: string; password: string }): Observable<ApiResponse<{ token: string; user: User }>> {
    // Stage 1 Foundation stub (matches Supabase Auth session)
    const mockUser: User = {
      id: 1,
      username: credentials.identifier,
      email: credentials.identifier.includes('@') ? credentials.identifier : `${credentials.identifier}@school.internal`,
      status: 'ACTIVE',
      roles: [
        {
          id: 1,
          code: 'ROLE_ADMIN',
          name: 'School Admin',
          permissions: []
        }
      ],
      permissions: ['STUDENT_READ', 'STUDENT_WRITE', 'ATTENDANCE_MARK', 'FEE_READ', 'FEE_COLLECT'],
      displayName: credentials.identifier.toUpperCase()
    };

    const mockToken = 'mock-jwt-token-stage-1-foundation';
    this.storage.setToken(mockToken);
    this.storage.setItem('sms_current_user', mockUser);
    this.currentUser.set(mockUser);

    const response: ApiResponse<{ token: string; user: User }> = {
      success: true,
      message: 'Login successful',
      data: { token: mockToken, user: mockUser },
      timestamp: new Date().toISOString(),
      requestId: 'login-req-001'
    };

    return of(response).pipe(
      tap(() => this.router.navigate(['/dashboard']))
    );
  }

  logout(): void {
    this.storage.removeToken();
    this.storage.removeItem('sms_current_user');
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }
}
