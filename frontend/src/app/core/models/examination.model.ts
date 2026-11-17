export type ExamTermStatus = 'DRAFT' | 'ONGOING' | 'COMPLETED' | 'PUBLISHED';
export type AssessmentType = 'THEORY' | 'PRACTICAL' | 'INTERNAL_ASSESSMENT' | 'PROJECT' | 'VIVA';
export type ResultStatus = 'PASSED' | 'PROMOTED' | 'COMPARTMENT' | 'FAILED' | 'DETRIMENTAL';
export type GradingScaleType = 'CBSE_NINE_POINT' | 'THREE_POINT_A_B_C' | 'FIVE_POINT_A_E';

export interface ExamTermDto {
  id: number;
  academicYearId: number;
  academicYearName: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  weightagePercentage: number;
  status: ExamTermStatus;
  description?: string;
  createdAt?: string;
}

export interface CreateExamTermDto {
  academicYearId: number;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  weightagePercentage: number;
  description?: string;
}

export interface ExamAssessmentDto {
  id: number;
  examTermId: number;
  examTermName: string;
  classId: number;
  className: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  assessmentName: string;
  assessmentType: AssessmentType;
  maxMarks: number;
  passMarks: number;
  weightagePercentage: number;
  examDate?: string;
  roomId?: number;
  roomNumber?: string;
}

export interface CreateExamAssessmentDto {
  examTermId: number;
  classId: number;
  subjectId: number;
  assessmentName: string;
  assessmentType: AssessmentType;
  maxMarks: number;
  passMarks: number;
  weightagePercentage?: number;
  examDate?: string;
  roomId?: number;
}

export interface StudentMarksDto {
  id?: number;
  assessmentId: number;
  assessmentName: string;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  marksObtained?: number;
  maxMarks: number;
  passMarks: number;
  grade?: string;
  absent: boolean;
  remarks?: string;
  enteredByName?: string;
  enteredAt?: string;
}

export interface BatchMarksEntryItemDto {
  studentId: number;
  marksObtained?: number;
  absent: boolean;
  remarks?: string;
}

export interface BatchMarksEntryRequestDto {
  assessmentId: number;
  marksEntries: BatchMarksEntryItemDto[];
}

export interface CoscholasticActivityDto {
  id: number;
  name: string;
  code: string;
  category: string;
  scale: GradingScaleType;
  displayOrder: number;
}

export interface StudentCoscholasticGradeDto {
  id?: number;
  examTermId: number;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  activityId: number;
  activityName: string;
  activityCode: string;
  grade: string;
  remarks?: string;
}

export interface BatchCoscholasticItemDto {
  studentId: number;
  grade: string;
  remarks?: string;
}

export interface BatchCoscholasticEntryRequestDto {
  examTermId: number;
  activityId: number;
  gradeEntries: BatchCoscholasticItemDto[];
}

export interface SubjectMarksheetItemDto {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  theoryMarksObtained: number;
  theoryMaxMarks: number;
  internalMarksObtained: number;
  internalMaxMarks: number;
  totalMarksObtained: number;
  totalMaxMarks: number;
  grade: string;
  gradePoint: number;
  passed: boolean;
}

export interface StudentReportCardDto {
  id: number;
  examTermId: number;
  examTermName: string;
  examTermCode: string;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  classId: number;
  className: string;
  sectionId: number;
  sectionName: string;
  totalMarksObtained: number;
  maxPossibleMarks: number;
  percentage: number;
  overallGrade: string;
  cgpa: number;
  classRank: number;
  attendanceDaysPresent: number;
  totalWorkingDays: number;
  classTeacherRemarks?: string;
  resultStatus: ResultStatus;
  published: boolean;
  publishedAt?: string;
}

export interface CBSEFullReportCardDto {
  schoolName: string;
  affiliationNumber: string;
  schoolCode: string;
  board: string;
  schoolAddress: string;
  schoolEmail: string;
  schoolPhone: string;
  schoolLogoUrl?: string;

  academicYearName: string;
  examTermName: string;
  examTermCode: string;

  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: number;
  className: string;
  sectionName: string;
  apaarId?: string;
  pen?: string;
  dateOfBirth?: string;
  motherName?: string;
  fatherName?: string;

  scholasticResults: SubjectMarksheetItemDto[];

  totalMarksObtained: number;
  maxPossibleMarks: number;
  overallPercentage: number;
  overallGrade: string;
  cgpa: number;
  classRank: number;

  coscholasticResults: StudentCoscholasticGradeDto[];

  attendanceDaysPresent: number;
  totalWorkingDays: number;
  attendancePercentage: number;

  classTeacherRemarks?: string;
  resultStatus: ResultStatus;
  published: boolean;
  publishedAt?: string;
}

export interface ExamSubjectAnalyticsDto {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  averageMarks: number;
  maxMarks: number;
  highestMarks: number;
  lowestMarks: number;
  passPercentage: number;
  totalStudents: number;
}

export interface ExamClassAnalyticsDto {
  examTermId: number;
  examTermName: string;
  classId: number;
  className: string;
  totalStudents: number;
  passedStudents: number;
  compartmentStudents: number;
  failedStudents: number;
  overallPassPercentage: number;
  classAveragePercentage: number;
  highestPercentage: number;
  topperStudentName: string;
  subjectAnalytics: ExamSubjectAnalyticsDto[];
}
