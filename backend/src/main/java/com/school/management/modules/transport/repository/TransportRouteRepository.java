package com.school.management.modules.transport.repository;

import com.school.management.modules.transport.domain.TransportRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransportRouteRepository extends JpaRepository<TransportRoute, Long> {

    Optional<TransportRoute> findByRouteCode(String routeCode);

    boolean existsByRouteCode(String routeCode);

    List<TransportRoute> findByActiveTrue();
}
