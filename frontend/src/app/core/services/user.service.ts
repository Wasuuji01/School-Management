import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse } from '../models/api-response.model';
import { User, Role, Permission } from '../models/user.model';

export interface CreateUserPayload {
  username: string;
  email: string;
  phone?: string;
  password?: string;
  roleCodes: string[];
}

export interface UpdateUserPayload {
  email?: string;
  phone?: string;
  roleCodes?: string[];
}

export interface UpdateStatusPayload {
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED';
  reason?: string;
}

export interface AuditEventItem {
  id: number;
  actorUserId?: number;
  actorUsername?: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  status: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private api = inject(ApiService);

  getUsers(params?: {
    search?: string;
    status?: string;
    roleCode?: string;
    page?: number;
    size?: number;
  }): Observable<ApiResponse<PagedResponse<User>>> {
    return this.api.getPaged<User>('/users', params);
  }

  getUser(id: number): Observable<ApiResponse<User>> {
    return this.api.get<User>(`/users/${id}`);
  }

  createUser(payload: CreateUserPayload): Observable<ApiResponse<User>> {
    return this.api.post<User>('/users', payload);
  }

  updateUser(id: number, payload: UpdateUserPayload): Observable<ApiResponse<User>> {
    return this.api.put<User>(`/users/${id}`, payload);
  }

  updateStatus(id: number, payload: UpdateStatusPayload): Observable<ApiResponse<User>> {
    return this.api.patch<User>(`/users/${id}/status`, payload);
  }

  assignRoles(id: number, roleCodes: string[]): Observable<ApiResponse<User>> {
    return this.api.put<User>(`/users/${id}/roles`, { roleCodes });
  }

  getRoles(): Observable<ApiResponse<Role[]>> {
    return this.api.get<Role[]>('/roles');
  }

  getPermissions(): Observable<ApiResponse<Permission[]>> {
    return this.api.get<Permission[]>('/permissions');
  }

  getAuditLogs(params?: {
    actorUserId?: number;
    action?: string;
    targetType?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }): Observable<ApiResponse<PagedResponse<AuditEventItem>>> {
    return this.api.getPaged<AuditEventItem>('/audit-events', params);
  }
}
