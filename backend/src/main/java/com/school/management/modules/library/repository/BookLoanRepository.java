package com.school.management.modules.library.repository;

import com.school.management.modules.library.domain.BookLoan;
import com.school.management.modules.library.domain.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookLoanRepository extends JpaRepository<BookLoan, Long> {

    List<BookLoan> findByStatus(LoanStatus status);

    List<BookLoan> findByStudentId(Long studentId);

    List<BookLoan> findByStaffId(Long staffId);

    Optional<BookLoan> findByBookCopyIdAndStatus(Long bookCopyId, LoanStatus status);

    @Query("SELECT l FROM BookLoan l WHERE l.status = 'ISSUED' AND l.dueDate < :currentDate")
    List<BookLoan> findOverdueLoans(@Param("currentDate") LocalDate currentDate);

    long countByStatus(LoanStatus status);

    @Query("SELECT COALESCE(SUM(l.fineAmount), 0) FROM BookLoan l WHERE l.finePaid = true")
    BigDecimal sumTotalFinesCollected();
}
