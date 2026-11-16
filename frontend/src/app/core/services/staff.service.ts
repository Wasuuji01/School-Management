import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse } from '../models/api-response.model';
import {
  StaffDto,
  TeacherAllocationDto,
  CreateStaffRequestDto,
  UpdateStaffRequestDto,
  CreateTeacherAllocationDto,
  Department,
  StaffStatus
} from '../models/staff.model';

@Injectable({
  providedIn: 'root'
})
export class StaffService {
  private api = inject(ApiService);

  searchStaff(params: {
    department?: Department;
    status?: StaffStatus;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDirection?: string;
  }): Observable<ApiResponse<PagedResponse<StaffDto>>> {
    return this.api.getPaged<StaffDto>('/staff', params);
  }

  getStaffById(id: number): Observable<ApiResponse<StaffDto>> {
    return this.api.get<StaffDto>(`/staff/${id}`);
  }

  createStaff(dto: CreateStaffRequestDto): Observable<ApiResponse<StaffDto>> {
    return this.api.post<StaffDto>('/staff', dto);
  }

  updateStaff(id: number, dto: UpdateStaffRequestDto): Observable<ApiResponse<StaffDto>> {
    return this.api.put<StaffDto>(`/staff/${id}`, dto);
  }

  updateStatus(id: number, status: StaffStatus): Observable<ApiResponse<StaffDto>> {
    return this.api.patch<StaffDto>(`/staff/${id}/status`, { status });
  }

  getAllocations(staffId: number): Observable<ApiResponse<TeacherAllocationDto[]>> {
    return this.api.get<TeacherAllocationDto[]>(`/staff/${staffId}/allocations`);
  }

  assignTeacher(dto: CreateTeacherAllocationDto): Observable<ApiResponse<TeacherAllocationDto>> {
    return this.api.post<TeacherAllocationDto>('/staff/allocations', dto);
  }

  removeAllocation(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`/staff/allocations/${id}`);
  }
}
