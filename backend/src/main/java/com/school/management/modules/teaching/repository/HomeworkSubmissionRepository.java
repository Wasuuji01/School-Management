package com.school.management.modules.teaching.repository;

import com.school.management.modules.teaching.domain.HomeworkSubmission;
import com.school.management.modules.teaching.domain.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HomeworkSubmissionRepository extends JpaRepository<HomeworkSubmission, Long> {

    List<HomeworkSubmission> findByHomeworkId(Long homeworkId);

    Optional<HomeworkSubmission> findByHomeworkIdAndStudentId(Long homeworkId, Long studentId);

    List<HomeworkSubmission> findByStudentIdOrderBySubmissionDateDesc(Long studentId);

    long countByHomeworkId(Long homeworkId);

    long countByStatus(SubmissionStatus status);
}
