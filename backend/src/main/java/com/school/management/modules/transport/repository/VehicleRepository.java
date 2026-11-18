package com.school.management.modules.transport.repository;

import com.school.management.modules.transport.domain.Vehicle;
import com.school.management.modules.transport.domain.VehicleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    Optional<Vehicle> findByRegistrationNumber(String registrationNumber);

    boolean existsByRegistrationNumber(String registrationNumber);

    List<Vehicle> findByStatus(VehicleStatus status);

    @Query("SELECT COALESCE(SUM(v.capacity), 0) FROM Vehicle v WHERE v.status = 'ACTIVE'")
    long sumActiveFleetCapacity();
}
