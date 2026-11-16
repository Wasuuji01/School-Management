package com.school.management.modules.staff.repository;

import com.school.management.modules.staff.domain.Department;
import com.school.management.modules.staff.domain.Staff;
import com.school.management.modules.staff.domain.StaffStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {

    Optional<Staff> findByEmployeeCode(String employeeCode);

    boolean existsByEmployeeCode(String employeeCode);

    boolean existsByEmail(String email);

    @Query("""
        SELECT st FROM Staff st
        WHERE (:department IS NULL OR st.department = :department)
          AND (:status IS NULL OR st.status = :status)
          AND (:search IS NULL OR LOWER(st.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
                              OR LOWER(st.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
                              OR LOWER(st.employeeCode) LIKE LOWER(CONCAT('%', :search, '%'))
                              OR LOWER(st.email) LIKE LOWER(CONCAT('%', :search, '%'))
                              OR LOWER(st.designation) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<Staff> searchStaff(
            @Param("department") Department department,
            @Param("status") StaffStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    long countByDepartment(Department department);
}
