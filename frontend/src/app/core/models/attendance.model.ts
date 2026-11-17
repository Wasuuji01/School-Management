export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  HALF_DAY = 'HALF_DAY',
  EXCUSED = 'EXCUSED'
}

export enum StaffAttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  HALF_DAY = 'HALF_DAY',
  ON_LEAVE = 'ON_LEAVE'
}

export interface StudentAttendanceDto {
  id: number;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: string;
  classId: number;
  className: string;
  sectionId: number;
  sectionName: string;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
  markedByUsername?: string;
  markedAt: string;
}

export interface StudentAttendanceItemDto {
  studentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

export interface MarkStudentAttendanceRequestDto {
  sectionId: number;
  attendanceDate: string;
  items: StudentAttendanceItemDto[];
}

export interface AttendanceSummaryDto {
  sectionId: number;
  sectionName: string;
  className: string;
  attendanceDate: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  halfDayCount: number;
  excusedCount: number;
  attendancePercentage: number;
}

export interface StudentAttendanceStatsDto {
  studentId: number;
  studentName: string;
  admissionNumber: string;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  attendancePercentage: number;
  recentHistory: StudentAttendanceDto[];
}

export interface StaffAttendanceDto {
  id: number;
  staffId: number;
  staffName: string;
  employeeCode: string;
  department: string;
  designation: string;
  attendanceDate: string;
  status: StaffAttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
  markedByUsername?: string;
}

export interface MarkStaffAttendanceRequestDto {
  staffId: number;
  attendanceDate: string;
  status: StaffAttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
}
