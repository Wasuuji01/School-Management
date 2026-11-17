import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  HomeworkDto,
  CreateHomeworkDto,
  HomeworkSubmissionDto,
  SubmitHomeworkDto,
  EvaluateSubmissionDto,
  HomeworkStatsDto
} from '../models/homework.model';

@Injectable({
  providedIn: 'root'
})
export class HomeworkService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/homework`;

  getHomework(classId: number, sectionId?: number): Observable<HomeworkDto[]> {
    let params = new HttpParams().set('classId', classId.toString());
    if (sectionId) {
      params = params.set('sectionId', sectionId.toString());
    }
    return this.http.get<ApiResponse<HomeworkDto[]>>(this.baseUrl, { params })
      .pipe(map(res => res.data));
  }

  getHomeworkById(id: number): Observable<HomeworkDto> {
    return this.http.get<ApiResponse<HomeworkDto>>(`${this.baseUrl}/${id}`)
      .pipe(map(res => res.data));
  }

  createHomework(dto: CreateHomeworkDto): Observable<HomeworkDto> {
    return this.http.post<ApiResponse<HomeworkDto>>(this.baseUrl, dto)
      .pipe(map(res => res.data));
  }

  submitHomework(homeworkId: number, dto: SubmitHomeworkDto): Observable<HomeworkSubmissionDto> {
    return this.http.post<ApiResponse<HomeworkSubmissionDto>>(`${this.baseUrl}/${homeworkId}/submit`, dto)
      .pipe(map(res => res.data));
  }

  getSubmissions(homeworkId: number): Observable<HomeworkSubmissionDto[]> {
    return this.http.get<ApiResponse<HomeworkSubmissionDto[]>>(`${this.baseUrl}/${homeworkId}/submissions`)
      .pipe(map(res => res.data));
  }

  evaluateSubmission(submissionId: number, dto: EvaluateSubmissionDto): Observable<HomeworkSubmissionDto> {
    return this.http.post<ApiResponse<HomeworkSubmissionDto>>(`${this.baseUrl}/submissions/${submissionId}/evaluate`, dto)
      .pipe(map(res => res.data));
  }

  getStudentSubmissions(studentId: number): Observable<HomeworkSubmissionDto[]> {
    return this.http.get<ApiResponse<HomeworkSubmissionDto[]>>(`${this.baseUrl}/student/${studentId}`)
      .pipe(map(res => res.data));
  }

  getHomeworkStats(): Observable<HomeworkStatsDto> {
    return this.http.get<ApiResponse<HomeworkStatsDto>>(`${this.baseUrl}/stats`)
      .pipe(map(res => res.data));
  }
}
