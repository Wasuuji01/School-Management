export type NoticeCategory = 'ACADEMIC' | 'ADMINISTRATIVE' | 'EVENT' | 'HOLIDAY' | 'EXAMINATION' | 'GENERAL';
export type NoticeAudience = 'ALL' | 'STUDENTS' | 'PARENTS' | 'TEACHERS' | 'STAFF';
export type NoticePriority = 'NORMAL' | 'HIGH' | 'URGENT';
export type EventType = 'HOLIDAY' | 'EXAMINATION' | 'SPORTS' | 'CULTURAL' | 'MEETING' | 'TRAINING' | 'EVENT';

export interface NoticeDto {
  id: number;
  title: string;
  content: string;
  category: NoticeCategory;
  targetAudience: NoticeAudience;
  classId?: number;
  className?: string;
  priority: NoticePriority;
  attachmentUrl?: string;
  publishedAt: string;
  expiresAt?: string;
  active: boolean;
  authorId: number;
  authorName: string;
}

export interface CreateNoticeDto {
  title: string;
  content: string;
  category: NoticeCategory;
  targetAudience: NoticeAudience;
  classId?: number;
  priority: NoticePriority;
  attachmentUrl?: string;
  expiresAt?: string;
}

export interface AcademicEventDto {
  id: number;
  academicYearId: number;
  academicYearName: string;
  title: string;
  description?: string;
  eventType: EventType;
  startDate: string;
  endDate: string;
  holiday: boolean;
}

export interface CreateAcademicEventDto {
  academicYearId: number;
  title: string;
  description?: string;
  eventType: EventType;
  startDate: string;
  endDate: string;
  holiday: boolean;
}

export interface NoticeStatsDto {
  totalActive: number;
  urgentCount: number;
  academicCount: number;
  holidayCount: number;
}
