package com.school.management.modules.transport.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.repository.StudentRepository;
import com.school.management.modules.transport.domain.*;
import com.school.management.modules.transport.dto.*;
import com.school.management.modules.transport.repository.RouteStopRepository;
import com.school.management.modules.transport.repository.StudentTransportAllocationRepository;
import com.school.management.modules.transport.repository.TransportRouteRepository;
import com.school.management.modules.transport.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransportService {

    private final VehicleRepository vehicleRepository;
    private final TransportRouteRepository routeRepository;
    private final RouteStopRepository stopRepository;
    private final StudentTransportAllocationRepository allocationRepository;
    private final StudentRepository studentRepository;
    private final AcademicYearRepository academicYearRepository;

    // --- Fleet / Vehicles ---

    @Transactional(readOnly = true)
    public List<VehicleDto> getAllVehicles() {
        return vehicleRepository.findAll().stream()
                .map(this::mapToVehicleDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VehicleDto getVehicleById(Long id) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", id));
        return mapToVehicleDto(v);
    }

    @Transactional
    public VehicleDto createVehicle(CreateVehicleDto dto) {
        if (vehicleRepository.existsByRegistrationNumber(dto.getRegistrationNumber())) {
            throw new IllegalArgumentException("Vehicle with registration " + dto.getRegistrationNumber() + " already exists");
        }

        Vehicle vehicle = Vehicle.builder()
                .registrationNumber(dto.getRegistrationNumber().trim().toUpperCase())
                .model(dto.getModel())
                .capacity(dto.getCapacity())
                .driverName(dto.getDriverName())
                .driverPhone(dto.getDriverPhone())
                .driverLicense(dto.getDriverLicense())
                .helperName(dto.getHelperName())
                .helperPhone(dto.getHelperPhone())
                .status(dto.getStatus() != null ? dto.getStatus() : VehicleStatus.ACTIVE)
                .insuranceExpiry(dto.getInsuranceExpiry())
                .fitnessExpiry(dto.getFitnessExpiry())
                .build();

        return mapToVehicleDto(vehicleRepository.save(vehicle));
    }

    @Transactional
    public VehicleDto updateVehicleStatus(Long id, VehicleStatus status) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", id));
        v.setStatus(status);
        return mapToVehicleDto(vehicleRepository.save(v));
    }

    // --- Routes & Stops ---

    @Transactional(readOnly = true)
    public List<TransportRouteDto> getAllRoutes(boolean activeOnly) {
        List<TransportRoute> routes = activeOnly ? routeRepository.findByActiveTrue() : routeRepository.findAll();
        return routes.stream()
                .map(this::mapToRouteDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransportRouteDto getRouteById(Long id) {
        TransportRoute route = routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", "id", id));
        return mapToRouteDto(route);
    }

    @Transactional
    public TransportRouteDto createRoute(CreateTransportRouteDto dto) {
        if (routeRepository.existsByRouteCode(dto.getRouteCode())) {
            throw new IllegalArgumentException("Route code already exists: " + dto.getRouteCode());
        }

        Vehicle vehicle = null;
        if (dto.getVehicleId() != null) {
            vehicle = vehicleRepository.findById(dto.getVehicleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", dto.getVehicleId()));
        }

        TransportRoute route = TransportRoute.builder()
                .routeCode(dto.getRouteCode().trim().toUpperCase())
                .routeName(dto.getRouteName())
                .vehicle(vehicle)
                .startPoint(dto.getStartPoint())
                .destination(dto.getDestination())
                .morningDepartureTime(dto.getMorningDepartureTime())
                .eveningDepartureTime(dto.getEveningDepartureTime())
                .monthlyFee(dto.getMonthlyFee() != null ? dto.getMonthlyFee() : java.math.BigDecimal.ZERO)
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        return mapToRouteDto(routeRepository.save(route));
    }

    @Transactional(readOnly = true)
    public List<RouteStopDto> getStopsForRoute(Long routeId) {
        return stopRepository.findByRouteIdOrderByStopOrderAsc(routeId).stream()
                .map(this::mapToStopDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public RouteStopDto addStop(Long routeId, CreateRouteStopDto dto) {
        TransportRoute route = routeRepository.findById(routeId)
                .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", "id", routeId));

        RouteStop stop = RouteStop.builder()
                .route(route)
                .stopName(dto.getStopName())
                .stopOrder(dto.getStopOrder())
                .pickupTime(dto.getPickupTime())
                .dropTime(dto.getDropTime())
                .distanceKm(dto.getDistanceKm())
                .build();

        return mapToStopDto(stopRepository.save(stop));
    }

    // --- Allocations ---

    @Transactional
    public StudentTransportAllocationDto allocateStudent(AllocateTransportDto dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));

        TransportRoute route = routeRepository.findById(dto.getRouteId())
                .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", "id", dto.getRouteId()));

        RouteStop stop = stopRepository.findById(dto.getStopId())
                .orElseThrow(() -> new ResourceNotFoundException("RouteStop", "id", dto.getStopId()));

        if (!stop.getRoute().getId().equals(route.getId())) {
            throw new IllegalArgumentException("Selected stop does not belong to the selected route");
        }

        // Check vehicle capacity
        if (route.getVehicle() != null) {
            long currentAllocations = allocationRepository.countByRouteIdAndStatus(route.getId(), AllocationStatus.ACTIVE);
            if (currentAllocations >= route.getVehicle().getCapacity()) {
                throw classCapacityExceeded(route.getVehicle().getCapacity(), route.getVehicle().getRegistrationNumber());
            }
        }

        AcademicYear academicYear;
        if (dto.getAcademicYearId() != null) {
            academicYear = academicYearRepository.findById(dto.getAcademicYearId())
                    .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", "id", dto.getAcademicYearId()));
        } else {
            academicYear = academicYearRepository.findByIsCurrentTrue()
                    .orElseGet(() -> academicYearRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new IllegalStateException("No active academic session found")));
        }

        // Deactivate previous active allocation for this academic year if present
        allocationRepository.findByStudentIdAndAcademicYearIdAndStatus(student.getId(), academicYear.getId(), AllocationStatus.ACTIVE)
                .ifPresent(prev -> {
                    prev.setStatus(AllocationStatus.CANCELLED);
                    prev.setEndDate(LocalDate.now());
                    allocationRepository.save(prev);
                });

        StudentTransportAllocation allocation = StudentTransportAllocation.builder()
                .student(student)
                .route(route)
                .stop(stop)
                .academicYear(academicYear)
                .startDate(dto.getStartDate() != null ? dto.getStartDate() : LocalDate.now())
                .status(AllocationStatus.ACTIVE)
                .emergencyPhone(dto.getEmergencyPhone())
                .build();

        StudentTransportAllocation saved = allocationRepository.save(allocation);
        log.info("Student {} allocated to route {} at stop {}", student.getAdmissionNumber(), route.getRouteCode(), stop.getStopName());
        return mapToAllocationDto(saved);
    }

    private IllegalStateException classCapacityExceeded(int capacity, String reg) {
        return new IllegalStateException("Cannot allocate student: Vehicle " + reg + " has reached its maximum passenger capacity of " + capacity);
    }

    @Transactional
    public StudentTransportAllocationDto cancelAllocation(Long allocationId) {
        StudentTransportAllocation alloc = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException("StudentTransportAllocation", "id", allocationId));

        alloc.setStatus(AllocationStatus.CANCELLED);
        alloc.setEndDate(LocalDate.now());
        return mapToAllocationDto(allocationRepository.save(alloc));
    }

    @Transactional(readOnly = true)
    public List<StudentTransportAllocationDto> getRouteManifest(Long routeId) {
        return allocationRepository.findActiveAllocationsByRouteOrderByStop(routeId).stream()
                .map(this::mapToAllocationDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentTransportAllocationDto getStudentAllocation(Long studentId) {
        AcademicYear currentYear = academicYearRepository.findByIsCurrentTrue()
                .orElseGet(() -> academicYearRepository.findAll().stream().findFirst().orElse(null));

        if (currentYear == null) return null;

        return allocationRepository.findByStudentIdAndAcademicYearIdAndStatus(studentId, currentYear.getId(), AllocationStatus.ACTIVE)
                .map(this::mapToAllocationDto)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public TransportStatsDto getTransportStats() {
        long totalVehicles = vehicleRepository.count();
        long activeVehicles = vehicleRepository.findByStatus(VehicleStatus.ACTIVE).size();
        long totalRoutes = routeRepository.count();
        long totalCapacity = vehicleRepository.sumActiveFleetCapacity();
        long allocatedStudents = allocationRepository.countByStatus(AllocationStatus.ACTIVE);

        return TransportStatsDto.builder()
                .totalVehicles(totalVehicles)
                .activeVehicles(activeVehicles)
                .totalRoutes(totalRoutes)
                .totalCapacity(totalCapacity)
                .allocatedStudents(allocatedStudents)
                .build();
    }

    // --- Mappers ---

    private VehicleDto mapToVehicleDto(Vehicle v) {
        return VehicleDto.builder()
                .id(v.getId())
                .registrationNumber(v.getRegistrationNumber())
                .model(v.getModel())
                .capacity(v.getCapacity())
                .driverName(v.getDriverName())
                .driverPhone(v.getDriverPhone())
                .driverLicense(v.getDriverLicense())
                .helperName(v.getHelperName())
                .helperPhone(v.getHelperPhone())
                .status(v.getStatus())
                .insuranceExpiry(v.getInsuranceExpiry())
                .fitnessExpiry(v.getFitnessExpiry())
                .build();
    }

    private TransportRouteDto mapToRouteDto(TransportRoute r) {
        List<RouteStopDto> stops = getStopsForRoute(r.getId());
        long allocatedCount = allocationRepository.countByRouteIdAndStatus(r.getId(), AllocationStatus.ACTIVE);

        return TransportRouteDto.builder()
                .id(r.getId())
                .routeCode(r.getRouteCode())
                .routeName(r.getRouteName())
                .vehicleId(r.getVehicle() != null ? r.getVehicle().getId() : null)
                .vehicleRegistration(r.getVehicle() != null ? r.getVehicle().getRegistrationNumber() : null)
                .vehicleModel(r.getVehicle() != null ? r.getVehicle().getModel() : null)
                .vehicleCapacity(r.getVehicle() != null ? r.getVehicle().getCapacity() : null)
                .driverName(r.getVehicle() != null ? r.getVehicle().getDriverName() : null)
                .driverPhone(r.getVehicle() != null ? r.getVehicle().getDriverPhone() : null)
                .startPoint(r.getStartPoint())
                .destination(r.getDestination())
                .morningDepartureTime(r.getMorningDepartureTime())
                .eveningDepartureTime(r.getEveningDepartureTime())
                .monthlyFee(r.getMonthlyFee())
                .active(r.getActive())
                .stopCount(stops.size())
                .allocatedStudentsCount(allocatedCount)
                .stops(stops)
                .build();
    }

    private RouteStopDto mapToStopDto(RouteStop s) {
        long countAtStop = allocationRepository.findByStopIdAndStatus(s.getId(), AllocationStatus.ACTIVE).size();
        return RouteStopDto.builder()
                .id(s.getId())
                .routeId(s.getRoute() != null ? s.getRoute().getId() : null)
                .stopName(s.getStopName())
                .stopOrder(s.getStopOrder())
                .pickupTime(s.getPickupTime())
                .dropTime(s.getDropTime())
                .distanceKm(s.getDistanceKm())
                .allocatedStudentsCount(countAtStop)
                .build();
    }

    private StudentTransportAllocationDto mapToAllocationDto(StudentTransportAllocation a) {
        Student s = a.getStudent();
        String studentName = s != null ? s.getFirstName() + (s.getLastName() != null ? " " + s.getLastName() : "") : null;
        String className = (s != null && s.getSchoolClass() != null) ? s.getSchoolClass().getName() : null;
        String sectionName = (s != null && s.getSection() != null) ? s.getSection().getName() : null;

        return StudentTransportAllocationDto.builder()
                .id(a.getId())
                .studentId(s != null ? s.getId() : null)
                .studentName(studentName)
                .admissionNumber(s != null ? s.getAdmissionNumber() : null)
                .rollNumber(s != null ? s.getRollNumber() : null)
                .className(className)
                .sectionName(sectionName)
                .routeId(a.getRoute() != null ? a.getRoute().getId() : null)
                .routeCode(a.getRoute() != null ? a.getRoute().getRouteCode() : null)
                .routeName(a.getRoute() != null ? a.getRoute().getRouteName() : null)
                .stopId(a.getStop() != null ? a.getStop().getId() : null)
                .stopName(a.getStop() != null ? a.getStop().getStopName() : null)
                .stopOrder(a.getStop() != null ? a.getStop().getStopOrder() : null)
                .pickupTime(a.getStop() != null ? a.getStop().getPickupTime() : null)
                .dropTime(a.getStop() != null ? a.getStop().getDropTime() : null)
                .academicYearId(a.getAcademicYear() != null ? a.getAcademicYear().getId() : null)
                .academicYearName(a.getAcademicYear() != null ? a.getAcademicYear().getName() : null)
                .startDate(a.getStartDate())
                .endDate(a.getEndDate())
                .status(a.getStatus())
                .emergencyPhone(a.getEmergencyPhone())
                .build();
    }
}
