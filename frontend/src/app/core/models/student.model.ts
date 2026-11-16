export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum BloodGroup {
  A_POSITIVE = 'A_POSITIVE',
  A_NEGATIVE = 'A_NEGATIVE',
  B_POSITIVE = 'B_POSITIVE',
  B_NEGATIVE = 'B_NEGATIVE',
  AB_POSITIVE = 'AB_POSITIVE',
  AB_NEGATIVE = 'AB_NEGATIVE',
  O_POSITIVE = 'O_POSITIVE',
  O_NEGATIVE = 'O_NEGATIVE'
}

export enum StudentCategory {
  GENERAL = 'GENERAL',
  OBC = 'OBC',
  SC = 'SC',
  ST = 'ST',
  EWS = 'EWS'
}

export enum StudentStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  TRANSFERRED = 'TRANSFERRED',
  ALUMNI = 'ALUMNI',
  SUSPENDED = 'SUSPENDED'
}

export enum RelationType {
  FATHER = 'FATHER',
  MOTHER = 'MOTHER',
  GUARDIAN = 'GUARDIAN'
}

export enum DocumentType {
  AADHAAR_CARD = 'AADHAAR_CARD',
  BIRTH_CERTIFICATE = 'BIRTH_CERTIFICATE',
  TRANSFER_CERTIFICATE = 'TRANSFER_CERTIFICATE',
  PREVIOUS_MARKSHEET = 'PREVIOUS_MARKSHEET',
  IMMUNIZATION_RECORD = 'IMMUNIZATION_RECORD',
  OTHER = 'OTHER'
}

export interface StudentDto {
  id: number;
  admissionNumber: string;
  rollNumber?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: BloodGroup;
  category: StudentCategory;
  motherTongue?: string;
  aadhaarNumber?: string;
  apaarId?: string;
  penNumber?: string;
  admissionDate: string;
  classId: number;
  className: string;
  sectionId: number;
  sectionName: string;
  academicYearId: number;
  academicYearName: string;
  status: StudentStatus;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalNotes?: string;
  createdAt: string;
}

export interface ParentDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  relationType: RelationType;
  phone: string;
  alternatePhone?: string;
  email?: string;
  occupation?: string;
  annualIncome?: number;
  residentialAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  isPrimaryContact: boolean;
}

export interface StudentDocumentDto {
  id: number;
  documentType: DocumentType;
  documentTitle: string;
  fileUrl: string;
  fileSizeBytes?: number;
  mimeType?: string;
  verified: boolean;
  uploadedAt: string;
}

export interface StudentDetailDto {
  student: StudentDto;
  parents: ParentDto[];
  documents: StudentDocumentDto[];
}

export interface CreateStudentRequestDto {
  admissionNumber?: string;
  rollNumber?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: BloodGroup;
  category?: StudentCategory;
  motherTongue?: string;
  aadhaarNumber?: string;
  apaarId?: string;
  penNumber?: string;
  admissionDate?: string;
  classId: number;
  sectionId: number;
  academicYearId: number;
  status?: StudentStatus;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalNotes?: string;
  parentFirstName?: string;
  parentLastName?: string;
  parentRelation?: RelationType;
  parentPhone?: string;
  parentEmail?: string;
  parentOccupation?: string;
  parentAddress?: string;
}

export interface UpdateStudentRequestDto {
  rollNumber?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: Gender;
  bloodGroup?: BloodGroup;
  category?: StudentCategory;
  motherTongue?: string;
  aadhaarNumber?: string;
  apaarId?: string;
  penNumber?: string;
  classId?: number;
  sectionId?: number;
  academicYearId?: number;
  status?: StudentStatus;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalNotes?: string;
}
