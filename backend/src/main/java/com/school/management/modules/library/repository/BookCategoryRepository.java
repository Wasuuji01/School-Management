package com.school.management.modules.library.repository;

import com.school.management.modules.library.domain.BookCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BookCategoryRepository extends JpaRepository<BookCategory, Long> {
    Optional<BookCategory> findByCode(String code);
    boolean existsByCode(String code);
}
