package com.school.management.modules.identity.repository;

import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findBySupabaseUid(String supabaseUid);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    long countByStatus(UserStatus status);

    @Query("SELECT DISTINCT u FROM User u LEFT JOIN u.roles r WHERE " +
           "(:search IS NULL OR LOWER(u.username) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "  OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "  OR u.phone LIKE CONCAT('%', :search, '%')) AND " +
           "(:status IS NULL OR u.status = :status) AND " +
           "(:roleCode IS NULL OR r.code = :roleCode)")
    Page<User> searchUsers(
            @Param("search") String search,
            @Param("status") UserStatus status,
            @Param("roleCode") String roleCode,
            Pageable pageable
    );
}
