export interface FieldErrorDetail {
  field: string;
  code: string;
  message: string;
  rejectedValue?: any;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: FieldErrorDetail[];
  timestamp: string;
  requestId: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  sort: string;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  fieldErrors?: FieldErrorDetail[];
  requestId: string;
}
