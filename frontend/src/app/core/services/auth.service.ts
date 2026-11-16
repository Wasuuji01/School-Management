import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { User, UserRole } from '../models/user.model';
import { StorageService } from './storage.service';
import { ApiResponse } from '../models/api-response.model';
import { environment } from '../../../environments/environment';

export interface AuthLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: number;
    username: string;
    email: string;
    phone?: string;
    status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED';
    roles: any[];
    permissions: string[];
    createdAt?: string;
    lastLoginAt?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private storage = inject(StorageService);

  // Signals for fine-grained reactive state
  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly userRoles = computed(() => this.currentUser()?.roles.map(r => r.code) || []);
  readonly userPermissions = computed(() => this.currentUser()?.permissions || []);

  constructor() {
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
    if (this.hasRole('ROLE_ADMIN')) {
      return true;
    }
    return this.userPermissions().includes(permission);
  }

  login(credentials: { identifier: string; password: string }): Observable<ApiResponse<AuthLoginResponse>> {
    return this.http.post<ApiResponse<AuthLoginResponse>>(`${environment.apiBaseUrl}/auth/login`, credentials).pipe(
      tap(res => {
        if (res?.data?.accessToken) {
          this.storage.setToken(res.data.accessToken);
          const mappedUser: User = {
            id: res.data.user.id,
            username: res.data.user.username,
            email: res.data.user.email,
            phone: res.data.user.phone,
            status: res.data.user.status,
            roles: res.data.user.roles || [],
            permissions: res.data.user.permissions || [],
            displayName: res.data.user.username.toUpperCase()
          };
          this.storage.setItem('sms_current_user', mappedUser);
          this.currentUser.set(mappedUser);
        }
      }),
      catchError(err => {
        // Dev fallback for offline preview when backend is not running
        if (!environment.production && credentials.password === 'Admin@123' && (credentials.identifier === 'admin' || credentials.identifier === 'admin@school.internal')) {
          const fallbackUser: User = {
            id: 1,
            username: 'admin',
            email: 'admin@school.internal',
            status: 'ACTIVE',
            roles: [
              {
                id: 1,
                code: 'ROLE_ADMIN',
                name: 'School Administrator',
                permissions: []
              }
            ],
            permissions: [
              'USER_READ', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE',
              'ROLE_MANAGE', 'AUDIT_READ', 'STUDENT_READ', 'STUDENT_WRITE'
            ],
            displayName: 'ADMINISTRATOR'
          };
          const mockToken = 'dev-fallback-admin-jwt';
          this.storage.setToken(mockToken);
          this.storage.setItem('sms_current_user', fallbackUser);
          this.currentUser.set(fallbackUser);

          const fallbackRes: ApiResponse<AuthLoginResponse> = {
            success: true,
            message: 'Development offline login',
            data: {
              accessToken: mockToken,
              tokenType: 'Bearer',
              expiresIn: 86400,
              user: fallbackUser
            },
            timestamp: new Date().toISOString(),
            requestId: 'dev-fallback-001'
          };
          return of(fallbackRes);
        }
        return throwError(() => err);
      }),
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
