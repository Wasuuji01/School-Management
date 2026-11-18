import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  VehicleDto,
  CreateVehicleDto,
  VehicleStatus,
  TransportRouteDto,
  CreateTransportRouteDto,
  RouteStopDto,
  CreateRouteStopDto,
  StudentTransportAllocationDto,
  AllocateTransportDto,
  TransportStatsDto
} from '../models/transport.model';

@Injectable({
  providedIn: 'root'
})
export class TransportService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/transport`;

  // Vehicles
  getAllVehicles(): Observable<VehicleDto[]> {
    return this.http.get<ApiResponse<VehicleDto[]>>(`${this.baseUrl}/vehicles`)
      .pipe(map(res => res.data));
  }

  createVehicle(dto: CreateVehicleDto): Observable<VehicleDto> {
    return this.http.post<ApiResponse<VehicleDto>>(`${this.baseUrl}/vehicles`, dto)
      .pipe(map(res => res.data));
  }

  updateVehicleStatus(id: number, status: VehicleStatus): Observable<VehicleDto> {
    const params = new HttpParams().set('status', status);
    return this.http.put<ApiResponse<VehicleDto>>(`${this.baseUrl}/vehicles/${id}/status`, {}, { params })
      .pipe(map(res => res.data));
  }

  // Routes & Stops
  getAllRoutes(activeOnly = false): Observable<TransportRouteDto[]> {
    const params = new HttpParams().set('activeOnly', activeOnly.toString());
    return this.http.get<ApiResponse<TransportRouteDto[]>>(`${this.baseUrl}/routes`, { params })
      .pipe(map(res => res.data));
  }

  getRouteById(id: number): Observable<TransportRouteDto> {
    return this.http.get<ApiResponse<TransportRouteDto>>(`${this.baseUrl}/routes/${id}`)
      .pipe(map(res => res.data));
  }

  createRoute(dto: CreateTransportRouteDto): Observable<TransportRouteDto> {
    return this.http.post<ApiResponse<TransportRouteDto>>(`${this.baseUrl}/routes`, dto)
      .pipe(map(res => res.data));
  }

  getStopsForRoute(routeId: number): Observable<RouteStopDto[]> {
    return this.http.get<ApiResponse<RouteStopDto[]>>(`${this.baseUrl}/routes/${routeId}/stops`)
      .pipe(map(res => res.data));
  }

  addStop(routeId: number, dto: CreateRouteStopDto): Observable<RouteStopDto> {
    return this.http.post<ApiResponse<RouteStopDto>>(`${this.baseUrl}/routes/${routeId}/stops`, dto)
      .pipe(map(res => res.data));
  }

  // Allocations
  allocateStudent(dto: AllocateTransportDto): Observable<StudentTransportAllocationDto> {
    return this.http.post<ApiResponse<StudentTransportAllocationDto>>(`${this.baseUrl}/allocations`, dto)
      .pipe(map(res => res.data));
  }

  cancelAllocation(allocationId: number): Observable<StudentTransportAllocationDto> {
    return this.http.delete<ApiResponse<StudentTransportAllocationDto>>(`${this.baseUrl}/allocations/${allocationId}`)
      .pipe(map(res => res.data));
  }

  getRouteManifest(routeId: number): Observable<StudentTransportAllocationDto[]> {
    return this.http.get<ApiResponse<StudentTransportAllocationDto[]>>(`${this.baseUrl}/routes/${routeId}/manifest`)
      .pipe(map(res => res.data));
  }

  getStudentAllocation(studentId: number): Observable<StudentTransportAllocationDto> {
    return this.http.get<ApiResponse<StudentTransportAllocationDto>>(`${this.baseUrl}/student/${studentId}`)
      .pipe(map(res => res.data));
  }

  getTransportStats(): Observable<TransportStatsDto> {
    return this.http.get<ApiResponse<TransportStatsDto>>(`${this.baseUrl}/stats`)
      .pipe(map(res => res.data));
  }
}
