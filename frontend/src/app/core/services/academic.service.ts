import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse } from '../models/api-response.model';
import {
  AcademicYear,
  SchoolClass,
  Section,
  Subject,
  ClassSubject,
  Room,
  SchoolProfile
} from '../models/academic.model';

@Injectable({
  providedIn: 'root'
})
export class AcademicService {
  private api = inject(ApiService);

  // Academic Years
  getAcademicYears(): Observable<ApiResponse<AcademicYear[]>> {
    return this.api.get<AcademicYear[]>('/academic-years');
  }

  getCurrentAcademicYear(): Observable<ApiResponse<AcademicYear>> {
    return this.api.get<AcademicYear>('/academic-years/current');
  }

  createAcademicYear(payload: {
    name: string;
    startDate: string;
    endDate: string;
    isCurrent?: boolean;
    status?: string;
  }): Observable<ApiResponse<AcademicYear>> {
    return this.api.post<AcademicYear>('/academic-years', payload);
  }

  activateAcademicYear(id: number): Observable<ApiResponse<AcademicYear>> {
    return this.api.post<AcademicYear>(`/academic-years/${id}/activate`, {});
  }

  // Classes & Sections
  getClasses(): Observable<ApiResponse<SchoolClass[]>> {
    return this.api.get<SchoolClass[]>('/classes');
  }

  getClass(id: number): Observable<ApiResponse<SchoolClass>> {
    return this.api.get<SchoolClass>(`/classes/${id}`);
  }

  createClass(payload: {
    name: string;
    numericGrade: number;
    stage: string;
    displayOrder?: number;
  }): Observable<ApiResponse<SchoolClass>> {
    return this.api.post<SchoolClass>('/classes', payload);
  }

  getSections(classId: number): Observable<ApiResponse<Section[]>> {
    return this.api.get<Section[]>(`/classes/${classId}/sections`);
  }

  getSectionsByClass(classId: number): Observable<ApiResponse<Section[]>> {
    return this.getSections(classId);
  }

  createSection(classId: number, payload: {
    name: string;
    maxCapacity?: number;
    roomId?: number;
    classTeacherId?: number;
  }): Observable<ApiResponse<Section>> {
    return this.api.post<Section>(`/classes/${classId}/sections`, payload);
  }

  updateSection(sectionId: number, payload: {
    name?: string;
    maxCapacity?: number;
    roomId?: number;
    classTeacherId?: number;
  }): Observable<ApiResponse<Section>> {
    return this.api.put<Section>(`/sections/${sectionId}`, payload);
  }

  // Subjects & Curriculum
  getSubjects(): Observable<ApiResponse<Subject[]>> {
    return this.api.get<Subject[]>('/subjects');
  }

  createSubject(payload: {
    code: string;
    name: string;
    subjectType: string;
    isElective?: boolean;
  }): Observable<ApiResponse<Subject>> {
    return this.api.post<Subject>('/subjects', payload);
  }

  getClassSubjects(classId: number): Observable<ApiResponse<ClassSubject[]>> {
    return this.api.get<ClassSubject[]>(`/classes/${classId}/subjects`);
  }

  assignSubject(classId: number, payload: {
    subjectId: number;
    compulsory?: boolean;
    weeklyPeriods?: number;
    credits?: number;
  }): Observable<ApiResponse<ClassSubject>> {
    return this.api.post<ClassSubject>(`/classes/${classId}/subjects`, payload);
  }

  removeSubject(classId: number, subjectId: number): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`/classes/${classId}/subjects/${subjectId}`);
  }

  // Rooms & Facilities
  getRooms(): Observable<ApiResponse<Room[]>> {
    return this.api.get<Room[]>('/rooms');
  }

  createRoom(payload: {
    roomNumber: string;
    buildingBlock?: string;
    floor?: number;
    capacity: number;
    roomType: string;
  }): Observable<ApiResponse<Room>> {
    return this.api.post<Room>('/rooms', payload);
  }

  // School Profile
  getSchoolProfile(): Observable<ApiResponse<SchoolProfile>> {
    return this.api.get<SchoolProfile>('/school-profile');
  }

  updateSchoolProfile(payload: SchoolProfile): Observable<ApiResponse<SchoolProfile>> {
    return this.api.put<SchoolProfile>('/school-profile', payload);
  }
}
