export type HomeworkStatus = 'ASSIGNED' | 'CLOSED' | 'ARCHIVED';
export type SubmissionStatus = 'PENDING' | 'SUBMITTED' | 'LATE' | 'EVALUATED';

export interface HomeworkDto {
  id: number;
  classId: number;
  className: string;
  sectionId?: number;
  sectionName?: string;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  teacherId: number;
  teacherName: string;
  title: string;
  description: string;
  attachmentUrl?: string;
  assignedDate: string;
  dueDate: string;
  maxMarks?: number;
  status: HomeworkStatus;
  submissionCount: number;
  createdAt?: string;
}

export interface CreateHomeworkDto {
  classId: number;
  sectionId?: number;
  subjectId: number;
  title: string;
  description: string;
  attachmentUrl?: string;
  assignedDate: string;
  dueDate: string;
  maxMarks?: number;
}

export interface HomeworkSubmissionDto {
  id: number;
  homeworkId: number;
  homeworkTitle: string;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  submissionDate: string;
  submissionText?: string;
  attachmentUrl?: string;
  status: SubmissionStatus;
  marksObtained?: number;
  maxMarks?: number;
  teacherFeedback?: string;
  evaluatedAt?: string;
  evaluatedByName?: string;
}

export interface SubmitHomeworkDto {
  studentId: number;
  submissionText?: string;
  attachmentUrl?: string;
}

export interface EvaluateSubmissionDto {
  marksObtained: number;
  feedback?: string;
}

export interface HomeworkStatsDto {
  totalAssigned: number;
  totalSubmissions: number;
  pendingEvaluations: number;
  evaluatedCount: number;
}
