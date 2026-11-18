export type VehicleStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
export type AllocationStatus = 'ACTIVE' | 'CANCELLED';

export interface VehicleDto {
  id: number;
  registrationNumber: string;
  model: string;
  capacity: number;
  driverName: string;
  driverPhone: string;
  driverLicense?: string;
  helperName?: string;
  helperPhone?: string;
  status: VehicleStatus;
  insuranceExpiry?: string;
  fitnessExpiry?: string;
}

export interface CreateVehicleDto {
  registrationNumber: string;
  model: string;
  capacity: number;
  driverName: string;
  driverPhone: string;
  driverLicense?: string;
  helperName?: string;
  helperPhone?: string;
  status?: VehicleStatus;
  insuranceExpiry?: string;
  fitnessExpiry?: string;
}

export interface RouteStopDto {
  id: number;
  routeId: number;
  stopName: string;
  stopOrder: number;
  pickupTime?: string;
  dropTime?: string;
  distanceKm?: number;
  allocatedStudentsCount: number;
}

export interface CreateRouteStopDto {
  stopName: string;
  stopOrder: number;
  pickupTime?: string;
  dropTime?: string;
  distanceKm?: number;
}

export interface TransportRouteDto {
  id: number;
  routeCode: string;
  routeName: string;
  vehicleId?: number;
  vehicleRegistration?: string;
  vehicleModel?: string;
  vehicleCapacity?: number;
  driverName?: string;
  driverPhone?: string;
  startPoint: string;
  destination: string;
  morningDepartureTime?: string;
  eveningDepartureTime?: string;
  monthlyFee: number;
  active: boolean;
  stopCount: number;
  allocatedStudentsCount: number;
  stops?: RouteStopDto[];
}

export interface CreateTransportRouteDto {
  routeCode: string;
  routeName: string;
  vehicleId?: number;
  startPoint: string;
  destination: string;
  morningDepartureTime?: string;
  eveningDepartureTime?: string;
  monthlyFee?: number;
  active?: boolean;
}

export interface StudentTransportAllocationDto {
  id: number;
  studentId: number;
  studentName: string;
  admissionNumber: string;
  rollNumber?: string;
  className?: string;
  sectionName?: string;
  routeId: number;
  routeCode: string;
  routeName: string;
  stopId: number;
  stopName: string;
  stopOrder: number;
  pickupTime?: string;
  dropTime?: string;
  academicYearId: number;
  academicYearName: string;
  startDate: string;
  endDate?: string;
  status: AllocationStatus;
  emergencyPhone?: string;
}

export interface AllocateTransportDto {
  studentId: number;
  routeId: number;
  stopId: number;
  academicYearId?: number;
  startDate?: string;
  emergencyPhone?: string;
}

export interface TransportStatsDto {
  totalVehicles: number;
  activeVehicles: number;
  totalRoutes: number;
  totalCapacity: number;
  allocatedStudents: number;
}
