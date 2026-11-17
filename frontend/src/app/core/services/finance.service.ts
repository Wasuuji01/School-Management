import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse } from '../models/api-response.model';
import {
  FeeHeadDto,
  CreateFeeHeadDto,
  FeeStructureDto,
  CreateFeeStructureDto,
  FeeConcessionDto,
  CreateFeeConcessionDto,
  StudentFeeAllocationDto,
  CollectFeePaymentRequestDto,
  FeeReceiptDto,
  DefaulterReportDto,
  FinanceOverviewDto
} from '../models/finance.model';

@Injectable({
  providedIn: 'root'
})
export class FinanceService {
  private api = inject(ApiService);

  getFeeHeads(): Observable<ApiResponse<FeeHeadDto[]>> {
    return this.api.get<FeeHeadDto[]>('/finance/heads');
  }

  createFeeHead(dto: CreateFeeHeadDto): Observable<ApiResponse<FeeHeadDto>> {
    return this.api.post<FeeHeadDto>('/finance/heads', dto);
  }

  getFeeStructures(classId?: number, academicYearId?: number): Observable<ApiResponse<FeeStructureDto[]>> {
    return this.api.get<FeeStructureDto[]>('/finance/structures', { classId, academicYearId });
  }

  createFeeStructure(dto: CreateFeeStructureDto): Observable<ApiResponse<FeeStructureDto>> {
    return this.api.post<FeeStructureDto>('/finance/structures', dto);
  }

  getConcessions(): Observable<ApiResponse<FeeConcessionDto[]>> {
    return this.api.get<FeeConcessionDto[]>('/finance/concessions');
  }

  createConcession(dto: CreateFeeConcessionDto): Observable<ApiResponse<FeeConcessionDto>> {
    return this.api.post<FeeConcessionDto>('/finance/concessions', dto);
  }

  getStudentDues(studentId: number, academicYearId?: number): Observable<ApiResponse<StudentFeeAllocationDto[]>> {
    return this.api.get<StudentFeeAllocationDto[]>(`/finance/students/${studentId}/dues`, { academicYearId });
  }

  collectPayment(req: CollectFeePaymentRequestDto): Observable<ApiResponse<FeeReceiptDto>> {
    return this.api.post<FeeReceiptDto>('/finance/payments', req);
  }

  getReceipt(receiptNumber: string): Observable<ApiResponse<FeeReceiptDto>> {
    return this.api.get<FeeReceiptDto>(`/finance/receipts/${receiptNumber}`);
  }

  getRecentPayments(): Observable<ApiResponse<FeeReceiptDto[]>> {
    return this.api.get<FeeReceiptDto[]>('/finance/payments/recent');
  }

  getDefaultersReport(): Observable<ApiResponse<DefaulterReportDto[]>> {
    return this.api.get<DefaulterReportDto[]>('/finance/reports/defaulters');
  }

  getFinanceOverview(academicYearId?: number): Observable<ApiResponse<FinanceOverviewDto>> {
    return this.api.get<FinanceOverviewDto>('/finance/reports/overview', { academicYearId });
  }
}
