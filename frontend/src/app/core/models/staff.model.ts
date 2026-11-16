export enum Department {
  ACADEMICS = 'ACADEMICS',
  ADMINISTRATION = 'ADMINISTRATION',
  FINANCE = 'FINANCE',
  SPORTS = 'SPORTS',
  LABORATORY = 'LABORATORY',
  LIBRARY = 'LIBRARY',
  TRANSPORT = 'TRANSPORT',
  MAINTENANCE = 'MAINTENANCE',
  SECURITY = 'SECURITY'
}

export enum EmploymentType {
  PERMANENT = 'PERMANENT',
  PROBATION = 'PROBATION',
  CONTRACT = 'CONTRACT',
  PART_TIME = 'PART_TIME',
  VISITING = 'VISITING'
}

export enum StaffStatus {
  ACTIVE = 'ACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  RESIGNED = 'RESIGNED',
  TERMINATED = 'TERMINATED',
  RETIRED = 'RETIRED'
}

export interface StaffDto {
  id: number;
  userId?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  department: Department;
  designation: string;
  qualification?: string;
  experienceYears?: number;
  joiningDate: string;
  employmentType: EmploymentType;
  status: StaffStatus;
  aadhaarNumber?: string;
  panNumber?: string;
  pfNumber?: string;
  esiNumber?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankIfsc?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  createdAt: string;
}

export interface TeacherAllocationDto {
  id: number;
  teacherId: number;
  teacherName: string;
  teacherCode: string;
  classId: number;
  className: string;
  sectionId: number;
  sectionName: string;
  subjectId?: number;
  subjectName?: string;
  academicYearId: number;
  academicYearName: string;
  isClassTeacher: boolean;
  periodsPerWeek: number;
}

export interface CreateStaffRequestDto {
  userId?: number;
  employeeCode?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  department: Department;
  designation: string;
  qualification?: string;
  experienceYears?: number;
  joiningDate?: string;
  employmentType?: EmploymentType;
  status?: StaffStatus;
  aadhaarNumber?: string;
  panNumber?: string;
  pfNumber?: string;
  esiNumber?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankIfsc?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface UpdateStaffRequestDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  department?: Department;
  designation?: string;
  qualification?: string;
  experienceYears?: number;
  employmentType?: EmploymentType;
  status?: StaffStatus;
  aadhaarNumber?: string;
  panNumber?: string;
  pfNumber?: string;
  esiNumber?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankIfsc?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface CreateTeacherAllocationDto {
  teacherId: number;
  classId: number;
  sectionId: number;
  subjectId?: number;
  academicYearId: number;
  isClassTeacher: boolean;
  periodsPerWeek?: number;
}
