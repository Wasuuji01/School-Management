import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  NoticeDto,
  CreateNoticeDto,
  NoticeAudience,
  NoticeStatsDto,
  AcademicEventDto,
  CreateAcademicEventDto
} from '../models/communication.model';

@Injectable({
  providedIn: 'root'
})
export class CommunicationService {
  private http = inject(HttpClient);
  private noticeUrl = `${environment.apiBaseUrl}/notices`;
  private calendarUrl = `${environment.apiBaseUrl}/calendar`;

  // Notices
  getActiveNotices(audience: NoticeAudience = 'ALL'): Observable<NoticeDto[]> {
    const params = new HttpParams().set('audience', audience);
    return this.http.get<ApiResponse<NoticeDto[]>>(this.noticeUrl, { params })
      .pipe(map(res => res.data));
  }

  getAllNotices(): Observable<NoticeDto[]> {
    return this.http.get<ApiResponse<NoticeDto[]>>(`${this.noticeUrl}/all`)
      .pipe(map(res => res.data));
  }

  getNoticeById(id: number): Observable<NoticeDto> {
    return this.http.get<ApiResponse<NoticeDto>>(`${this.noticeUrl}/${id}`)
      .pipe(map(res => res.data));
  }

  createNotice(dto: CreateNoticeDto): Observable<NoticeDto> {
    return this.http.post<ApiResponse<NoticeDto>>(this.noticeUrl, dto)
      .pipe(map(res => res.data));
  }

  toggleNoticeStatus(id: number, active: boolean): Observable<NoticeDto> {
    const params = new HttpParams().set('active', active.toString());
    return this.http.put<ApiResponse<NoticeDto>>(`${this.noticeUrl}/${id}/status`, {}, { params })
      .pipe(map(res => res.data));
  }

  getNoticeStats(): Observable<NoticeStatsDto> {
    return this.http.get<ApiResponse<NoticeStatsDto>>(`${this.noticeUrl}/stats`)
      .pipe(map(res => res.data));
  }

  // Academic Calendar
  getEvents(academicYearId: number): Observable<AcademicEventDto[]> {
    const params = new HttpParams().set('academicYearId', academicYearId.toString());
    return this.http.get<ApiResponse<AcademicEventDto[]>>(`${this.calendarUrl}/events`, { params })
      .pipe(map(res => res.data));
  }

  getHolidays(academicYearId: number): Observable<AcademicEventDto[]> {
    const params = new HttpParams().set('academicYearId', academicYearId.toString());
    return this.http.get<ApiResponse<AcademicEventDto[]>>(`${this.calendarUrl}/holidays`, { params })
      .pipe(map(res => res.data));
  }

  createEvent(dto: CreateAcademicEventDto): Observable<AcademicEventDto> {
    return this.http.post<ApiResponse<AcademicEventDto>>(`${this.calendarUrl}/events`, dto)
      .pipe(map(res => res.data));
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.calendarUrl}/events/${id}`)
      .pipe(map(() => undefined));
  }
}
