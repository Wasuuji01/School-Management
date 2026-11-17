import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse } from '../models/api-response.model';
import {
  StudentAttendanceDto,
  MarkStudentAttendanceRequestDto,
  AttendanceSummaryDto,
  StudentAttendanceStatsDto,
  StaffAttendanceDto,
  MarkStaffAttendanceRequestDto
} from '../models/attendance.model';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private api = inject(ApiService);

  markStudentAttendance(req: MarkStudentAttendanceRequestDto): Observable<ApiResponse<AttendanceSummaryDto>> {
    return this.api.post<AttendanceSummaryDto>('/attendance/students', req);
  }

  getSectionAttendance(sectionId: number, date?: string): Observable<ApiResponse<StudentAttendanceDto[]>> {
    return this.api.get<StudentAttendanceDto[]>('/attendance/students', { sectionId, date });
  }

  getSectionSummary(sectionId: number, date?: string): Observable<ApiResponse<AttendanceSummaryDto>> {
    return this.api.get<AttendanceSummaryDto>('/attendance/students/summary', { sectionId, date });
  }

  getStudentStats(studentId: number): Observable<ApiResponse<StudentAttendanceStatsDto>> {
    return this.api.get<StudentAttendanceStatsDto>(`/attendance/students/${studentId}/stats`);
  }

  markStaffAttendance(req: MarkStaffAttendanceRequestDto): Observable<ApiResponse<StaffAttendanceDto>> {
    return this.api.post<StaffAttendanceDto>('/attendance/staff', req);
  }

  getStaffAttendance(date?: string): Observable<ApiResponse<StaffAttendanceDto[]>> {
    return this.api.get<StaffAttendanceDto[]>('/attendance/staff', { date });
  }
}
