export type SchoolStage = 'FOUNDATIONAL' | 'PREPARATORY' | 'MIDDLE' | 'SECONDARY' | 'SENIOR_SECONDARY';
export type AcademicYearStatus = 'ACTIVE' | 'UPCOMING' | 'CLOSED';
export type SubjectType = 'THEORY' | 'PRACTICAL' | 'CO_SCHOLASTIC';
export type RoomType = 'CLASSROOM' | 'LABORATORY' | 'LIBRARY' | 'AUDITORIUM' | 'STAFF_ROOM' | 'ACTIVITY_ROOM';

export interface AcademicYear {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  status: AcademicYearStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Section {
  id: number;
  classId: number;
  className?: string;
  name: string;
  maxCapacity: number;
  roomId?: number;
  roomNumber?: string;
  classTeacherId?: number;
  classTeacherUsername?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SchoolClass {
  id: number;
  name: string;
  numericGrade: number;
  stage: SchoolStage;
  displayOrder: number;
  sections: Section[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Subject {
  id: number;
  code: string;
  name: string;
  subjectType: SubjectType;
  isElective: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClassSubject {
  id: number;
  classId: number;
  className?: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  subjectType: string;
  isCompulsory: boolean;
  weeklyPeriods: number;
  credits: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Room {
  id: number;
  roomNumber: string;
  buildingBlock?: string;
  floor: number;
  capacity: number;
  roomType: RoomType;
  createdAt?: string;
  updatedAt?: string;
}

export interface SchoolProfile {
  id?: number;
  schoolName: string;
  affiliationNumber?: string;
  schoolCode?: string;
  board?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  principalName?: string;
}
