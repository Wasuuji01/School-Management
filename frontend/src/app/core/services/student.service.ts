import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse } from '../models/api-response.model';
import {
  StudentDto,
  StudentDetailDto,
  CreateStudentRequestDto,
  UpdateStudentRequestDto,
  ParentDto,
  StudentDocumentDto,
  StudentStatus
} from '../models/student.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private api = inject(ApiService);

  searchStudents(params: {
    classId?: number;
    sectionId?: number;
    status?: StudentStatus;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDirection?: string;
  }): Observable<ApiResponse<PagedResponse<StudentDto>>> {
    return this.api.getPaged<StudentDto>('/students', params);
  }

  getStudentById(id: number): Observable<ApiResponse<StudentDto>> {
    return this.api.get<StudentDto>(`/students/${id}`);
  }

  getStudentDetail(id: number): Observable<ApiResponse<StudentDetailDto>> {
    return this.api.get<StudentDetailDto>(`/students/${id}/detail`);
  }

  enrollStudent(dto: CreateStudentRequestDto): Observable<ApiResponse<StudentDto>> {
    return this.api.post<StudentDto>('/students', dto);
  }

  updateStudent(id: number, dto: UpdateStudentRequestDto): Observable<ApiResponse<StudentDto>> {
    return this.api.put<StudentDto>(`/students/${id}`, dto);
  }

  updateStatus(id: number, status: StudentStatus): Observable<ApiResponse<StudentDto>> {
    return this.api.patch<StudentDto>(`/students/${id}/status`, { status });
  }

  addParent(studentId: number, dto: Partial<ParentDto>): Observable<ApiResponse<ParentDto>> {
    return this.api.post<ParentDto>(`/students/${studentId}/parents`, dto);
  }

  getDocuments(studentId: number): Observable<ApiResponse<StudentDocumentDto[]>> {
    return this.api.get<StudentDocumentDto[]>(`/students/${studentId}/documents`);
  }
}
