package com.school.management.modules.library.repository;

import com.school.management.modules.library.domain.BookCopy;
import com.school.management.modules.library.domain.BookCopyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    Optional<BookCopy> findByAccessionNumber(String accessionNumber);

    boolean existsByAccessionNumber(String accessionNumber);

    List<BookCopy> findByBookId(Long bookId);

    long countByStatus(BookCopyStatus status);
}
