import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  ExamTermDto,
  CreateExamTermDto,
  ExamTermStatus,
  ExamAssessmentDto,
  CreateExamAssessmentDto,
  StudentMarksDto,
  BatchMarksEntryRequestDto,
  CoscholasticActivityDto,
  StudentCoscholasticGradeDto,
  BatchCoscholasticEntryRequestDto,
  StudentReportCardDto,
  CBSEFullReportCardDto,
  ExamClassAnalyticsDto
} from '../models/examination.model';

@Injectable({
  providedIn: 'root'
})
export class ExaminationService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/exams`;

  // Exam Terms
  getTerms(academicYearId: number): Observable<ExamTermDto[]> {
    const params = new HttpParams().set('academicYearId', academicYearId.toString());
    return this.http.get<ApiResponse<ExamTermDto[]>>(`${this.baseUrl}/terms`, { params })
      .pipe(map(res => res.data));
  }

  getTerm(termId: number): Observable<ExamTermDto> {
    return this.http.get<ApiResponse<ExamTermDto>>(`${this.baseUrl}/terms/${termId}`)
      .pipe(map(res => res.data));
  }

  createTerm(dto: CreateExamTermDto): Observable<ExamTermDto> {
    return this.http.post<ApiResponse<ExamTermDto>>(`${this.baseUrl}/terms`, dto)
      .pipe(map(res => res.data));
  }

  updateTermStatus(termId: number, status: ExamTermStatus): Observable<ExamTermDto> {
    const params = new HttpParams().set('status', status);
    return this.http.put<ApiResponse<ExamTermDto>>(`${this.baseUrl}/terms/${termId}/status`, {}, { params })
      .pipe(map(res => res.data));
  }

  // Assessments
  getAssessments(termId: number, classId?: number, subjectId?: number): Observable<ExamAssessmentDto[]> {
    let params = new HttpParams().set('termId', termId.toString());
    if (classId) {
      params = params.set('classId', classId.toString());
    }
    if (subjectId) {
      params = params.set('subjectId', subjectId.toString());
    }
    return this.http.get<ApiResponse<ExamAssessmentDto[]>>(`${this.baseUrl}/assessments`, { params })
      .pipe(map(res => res.data));
  }

  createAssessment(dto: CreateExamAssessmentDto): Observable<ExamAssessmentDto> {
    return this.http.post<ApiResponse<ExamAssessmentDto>>(`${this.baseUrl}/assessments`, dto)
      .pipe(map(res => res.data));
  }

  // Marks Entry
  getMarks(assessmentId: number, sectionId: number): Observable<StudentMarksDto[]> {
    const params = new HttpParams()
      .set('assessmentId', assessmentId.toString())
      .set('sectionId', sectionId.toString());
    return this.http.get<ApiResponse<StudentMarksDto[]>>(`${this.baseUrl}/marks`, { params })
      .pipe(map(res => res.data));
  }

  saveBatchMarks(request: BatchMarksEntryRequestDto): Observable<StudentMarksDto[]> {
    return this.http.post<ApiResponse<StudentMarksDto[]>>(`${this.baseUrl}/marks/batch`, request)
      .pipe(map(res => res.data));
  }

  // Co-Scholastic
  getCoscholasticActivities(): Observable<CoscholasticActivityDto[]> {
    return this.http.get<ApiResponse<CoscholasticActivityDto[]>>(`${this.baseUrl}/coscholastic/activities`)
      .pipe(map(res => res.data));
  }

  getCoscholasticGrades(termId: number, sectionId: number): Observable<StudentCoscholasticGradeDto[]> {
    const params = new HttpParams()
      .set('termId', termId.toString())
      .set('sectionId', sectionId.toString());
    return this.http.get<ApiResponse<StudentCoscholasticGradeDto[]>>(`${this.baseUrl}/coscholastic/grades`, { params })
      .pipe(map(res => res.data));
  }

  saveBatchCoscholasticGrades(request: BatchCoscholasticEntryRequestDto): Observable<string> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/coscholastic/grades/batch`, request)
      .pipe(map(res => res.data));
  }

  // Report Cards
  compileReportCards(termId: number, classId: number, sectionId: number): Observable<StudentReportCardDto[]> {
    const params = new HttpParams()
      .set('termId', termId.toString())
      .set('classId', classId.toString())
      .set('sectionId', sectionId.toString());
    return this.http.post<ApiResponse<StudentReportCardDto[]>>(`${this.baseUrl}/report-cards/compile`, {}, { params })
      .pipe(map(res => res.data));
  }

  getReportCards(termId: number, classId: number, sectionId: number): Observable<StudentReportCardDto[]> {
    const params = new HttpParams()
      .set('termId', termId.toString())
      .set('classId', classId.toString())
      .set('sectionId', sectionId.toString());
    return this.http.get<ApiResponse<StudentReportCardDto[]>>(`${this.baseUrl}/report-cards`, { params })
      .pipe(map(res => res.data));
  }

  getFullReportCard(termId: number, studentId: number): Observable<CBSEFullReportCardDto> {
    const params = new HttpParams()
      .set('termId', termId.toString())
      .set('studentId', studentId.toString());
    return this.http.get<ApiResponse<CBSEFullReportCardDto>>(`${this.baseUrl}/report-cards/full`, { params })
      .pipe(map(res => res.data));
  }

  // Analytics
  getClassAnalytics(termId: number, classId: number): Observable<ExamClassAnalyticsDto> {
    const params = new HttpParams()
      .set('termId', termId.toString())
      .set('classId', classId.toString());
    return this.http.get<ApiResponse<ExamClassAnalyticsDto>>(`${this.baseUrl}/analytics`, { params })
      .pipe(map(res => res.data));
  }
}
