import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse } from '../models/api-response.model';
import { TimetableSlotDto, CreateTimetableSlotDto } from '../models/timetable.model';

@Injectable({
  providedIn: 'root'
})
export class TimetableService {
  private api = inject(ApiService);

  getSectionTimetable(sectionId: number, academicYearId?: number): Observable<ApiResponse<TimetableSlotDto[]>> {
    return this.api.get<TimetableSlotDto[]>(`/timetable/section/${sectionId}`, { academicYearId });
  }

  getTeacherTimetable(teacherId: number, academicYearId?: number): Observable<ApiResponse<TimetableSlotDto[]>> {
    return this.api.get<TimetableSlotDto[]>(`/timetable/teacher/${teacherId}`, { academicYearId });
  }

  createSlot(dto: CreateTimetableSlotDto): Observable<ApiResponse<TimetableSlotDto>> {
    return this.api.post<TimetableSlotDto>('/timetable/slots', dto);
  }

  deleteSlot(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`/timetable/slots/${id}`);
  }
}
