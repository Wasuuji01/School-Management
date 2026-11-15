package com.school.management.modules.identity.repository;

import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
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
}
