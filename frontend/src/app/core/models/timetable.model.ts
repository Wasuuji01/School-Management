export enum SlotType {
  LECTURE = 'LECTURE',
  LAB = 'LAB',
  ACTIVITY = 'ACTIVITY',
  BREAK = 'BREAK',
  ASSEMBLY = 'ASSEMBLY'
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY'
}

export interface TimetableSlotDto {
  id: number;
  academicYearId: number;
  academicYearName: string;
  classId: number;
  className: string;
  sectionId: number;
  sectionName: string;
  dayOfWeek: DayOfWeek;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId?: number;
  subjectName?: string;
  subjectCode?: string;
  teacherId?: number;
  teacherName?: string;
  teacherCode?: string;
  roomId?: number;
  roomNumber?: string;
  slotType: SlotType;
}

export interface CreateTimetableSlotDto {
  academicYearId: number;
  classId: number;
  sectionId: number;
  dayOfWeek: DayOfWeek;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId?: number;
  teacherId?: number;
  roomId?: number;
  slotType?: SlotType;
}
