package com.school.management.modules.finance.repository;

import com.school.management.modules.finance.domain.FeeStructure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {

    List<FeeStructure> findBySchoolClassIdAndAcademicYearId(Long classId, Long academicYearId);

    List<FeeStructure> findByAcademicYearId(Long academicYearId);

    boolean existsByAcademicYearIdAndSchoolClassIdAndFeeHeadId(Long academicYearId, Long classId, Long feeHeadId);
}
