export enum FeePeriod {
  ONE_TIME = 'ONE_TIME',
  ANNUAL = 'ANNUAL',
  TERMLY = 'TERMLY',
  MONTHLY = 'MONTHLY'
}

export enum FeeAllocationStatus {
  UNPAID = 'UNPAID',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  WAIVED = 'WAIVED'
}

export enum PaymentMode {
  CASH = 'CASH',
  UPI = 'UPI',
  NET_BANKING = 'NET_BANKING',
  CHEQUE = 'CHEQUE',
  DEBIT_CARD = 'DEBIT_CARD',
  CREDIT_CARD = 'CREDIT_CARD'
}

export enum ConcessionType {
  PERCENTAGE = 'PERCENTAGE',
  FLAT_AMOUNT = 'FLAT_AMOUNT'
}

export interface FeeHeadDto {
  id: number;
  name: string;
  code: string;
  description?: string;
  feePeriod: FeePeriod;
  refundable: boolean;
  createdAt: string;
}

export interface CreateFeeHeadDto {
  name: string;
  code: string;
  description?: string;
  feePeriod: FeePeriod;
  refundable: boolean;
}

export interface FeeStructureDto {
  id: number;
  academicYearId: number;
  academicYearName: string;
  classId: number;
  className: string;
  feeHeadId: number;
  feeHeadName: string;
  feeHeadCode: string;
  feePeriod: string;
  amount: number;
  dueDate?: string;
}

export interface CreateFeeStructureDto {
  academicYearId: number;
  classId: number;
  feeHeadId: number;
  amount: number;
  dueDate?: string;
}

export interface FeeConcessionDto {
  id: number;
  name: string;
  code: string;
  concessionType: ConcessionType;
  concessionValue: number;
  description?: string;
  active: boolean;
}

export interface CreateFeeConcessionDto {
  name: string;
  code: string;
  concessionType: ConcessionType;
  concessionValue: number;
  description?: string;
}

export interface StudentFeeAllocationDto {
  id: number;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: string;
  className: string;
  sectionName: string;
  feeStructureId: number;
  feeHeadName: string;
  feeHeadCode: string;
  feePeriod: string;
  originalAmount: number;
  discountAmount: number;
  netAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: FeeAllocationStatus;
  concessionName?: string;
}

export interface PaymentAllocationItemDto {
  allocationId: number;
  amountPaid: number;
}

export interface CollectFeePaymentRequestDto {
  studentId: number;
  totalAmount: number;
  paymentMode: PaymentMode;
  transactionReference?: string;
  paymentDate?: string;
  remarks?: string;
  items: PaymentAllocationItemDto[];
}

export interface FeeReceiptItemDto {
  allocationId: number;
  feeHeadName: string;
  feeHeadCode: string;
  originalAmount: number;
  discountAmount: number;
  netAmount: number;
  amountPaid: number;
  remainingAmount: number;
  status: string;
}

export interface FeeReceiptDto {
  id: number;
  receiptNumber: string;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  className: string;
  sectionName: string;
  academicYearName: string;
  totalAmountPaid: number;
  paymentMode: PaymentMode;
  transactionReference?: string;
  paymentDate: string;
  remarks?: string;
  cashierUsername?: string;
  createdAt: string;
  items: FeeReceiptItemDto[];
}

export interface DefaulterReportDto {
  studentId: number;
  studentName: string;
  admissionNumber: string;
  className: string;
  sectionName: string;
  parentName: string;
  parentPhone: string;
  totalOverdueAmount: number;
  overdueInstallmentsCount: number;
  earliestDueDate: string;
  daysOverdue: number;
}

export interface FinanceOverviewDto {
  totalBilled: number;
  totalCollected: number;
  totalOutstanding: number;
  totalDefaulters: number;
  collectionPercentage: number;
}
