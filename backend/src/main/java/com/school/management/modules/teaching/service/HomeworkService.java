package com.school.management.modules.teaching.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.domain.Subject;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.academics.repository.SubjectRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.repository.StudentRepository;
import com.school.management.modules.teaching.domain.Homework;
import com.school.management.modules.teaching.domain.HomeworkStatus;
import com.school.management.modules.teaching.domain.HomeworkSubmission;
import com.school.management.modules.teaching.domain.SubmissionStatus;
import com.school.management.modules.teaching.dto.*;
import com.school.management.modules.teaching.repository.HomeworkRepository;
import com.school.management.modules.teaching.repository.HomeworkSubmissionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class HomeworkService {

    private final HomeworkRepository homeworkRepository;
    private final HomeworkSubmissionRepository submissionRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<HomeworkDto> getHomeworkForClassSection(Long classId, Long sectionId) {
        List<Homework> list;
        if (sectionId != null) {
            list = homeworkRepository.findBySchoolClassIdAndSectionIdOrderByDueDateDesc(classId, sectionId);
        } else {
            list = homeworkRepository.findBySchoolClassIdOrderByDueDateDesc(classId);
        }
        return list.stream().map(this::toHomeworkDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HomeworkDto getHomeworkById(Long id) {
        Homework hw = homeworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Homework not found with id: " + id));
        return toHomeworkDto(hw);
    }

    @Transactional
    public HomeworkDto createHomework(CreateHomeworkDto dto, Long teacherUserId, String username) {
        SchoolClass sc = schoolClassRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + dto.getClassId()));

        Section sec = null;
        if (dto.getSectionId() != null) {
            sec = sectionRepository.findById(dto.getSectionId()).orElse(null);
        }

        Subject subj = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + dto.getSubjectId()));

        User teacher = null;
        if (teacherUserId != null) {
            teacher = userRepository.findById(teacherUserId).orElse(null);
        }
        if (teacher == null && username != null) {
            teacher = userRepository.findByUsername(username).orElse(null);
        }
        if (teacher == null) {
            teacher = userRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("No user found to assign as teacher"));
        }

        Homework hw = Homework.builder()
                .schoolClass(sc)
                .section(sec)
                .subject(subj)
                .teacher(teacher)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .attachmentUrl(dto.getAttachmentUrl())
                .assignedDate(dto.getAssignedDate())
                .dueDate(dto.getDueDate())
                .maxMarks(dto.getMaxMarks())
                .status(HomeworkStatus.ASSIGNED)
                .createdBy(username)
                .build();

        hw = homeworkRepository.save(hw);
        auditLogService.logEvent(teacher.getId(), "CREATE", "HOMEWORK", hw.getId().toString(), "SUCCESS",
                "Created homework " + hw.getTitle() + " for " + sc.getName(), "system");

        return toHomeworkDto(hw);
    }

    @Transactional
    public HomeworkSubmissionDto submitHomework(Long homeworkId, SubmitHomeworkDto dto, String username) {
        Homework hw = homeworkRepository.findById(homeworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Homework not found with id: " + homeworkId));

        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + dto.getStudentId()));

        HomeworkSubmission sub = submissionRepository.findByHomeworkIdAndStudentId(hw.getId(), student.getId())
                .orElse(HomeworkSubmission.builder()
                        .homework(hw)
                        .student(student)
                        .createdBy(username)
                        .build());

        sub.setSubmissionDate(LocalDateTime.now());
        sub.setSubmissionText(dto.getSubmissionText());
        sub.setAttachmentUrl(dto.getAttachmentUrl());

        boolean isLate = LocalDate.now().isAfter(hw.getDueDate());
        sub.setStatus(isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED);
        sub.setUpdatedBy(username);

        sub = submissionRepository.save(sub);
        auditLogService.logEvent(null, "SUBMIT", "HOMEWORK_SUBMISSION", sub.getId().toString(), "SUCCESS",
                "Student " + student.getAdmissionNumber() + " submitted homework " + hw.getTitle(), "system");

        return toSubmissionDto(sub);
    }

    @Transactional(readOnly = true)
    public List<HomeworkSubmissionDto> getSubmissionsForHomework(Long homeworkId) {
        return submissionRepository.findByHomeworkId(homeworkId)
                .stream().map(this::toSubmissionDto).collect(Collectors.toList());
    }

    @Transactional
    public HomeworkSubmissionDto evaluateSubmission(Long submissionId, EvaluateSubmissionDto dto, Long evaluatorUserId, String username) {
        HomeworkSubmission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with id: " + submissionId));

        User evaluator = null;
        if (evaluatorUserId != null) {
            evaluator = userRepository.findById(evaluatorUserId).orElse(null);
        }
        if (evaluator == null) {
            evaluator = userRepository.findByUsername(username).orElse(null);
        }

        sub.setMarksObtained(dto.getMarksObtained());
        sub.setTeacherFeedback(dto.getFeedback());
        sub.setEvaluatedAt(LocalDateTime.now());
        sub.setEvaluatedBy(evaluator);
        sub.setStatus(SubmissionStatus.EVALUATED);
        sub.setUpdatedBy(username);

        sub = submissionRepository.save(sub);
        auditLogService.logEvent(evaluator != null ? evaluator.getId() : null, "EVALUATE", "HOMEWORK_SUBMISSION",
                sub.getId().toString(), "SUCCESS", "Evaluated submission for student " + sub.getStudent().getAdmissionNumber(), "system");

        return toSubmissionDto(sub);
    }

    @Transactional(readOnly = true)
    public List<HomeworkSubmissionDto> getStudentSubmissions(Long studentId) {
        return submissionRepository.findByStudentIdOrderBySubmissionDateDesc(studentId)
                .stream().map(this::toSubmissionDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HomeworkStatsDto getHomeworkStats() {
        long totalAssigned = homeworkRepository.countByStatus(HomeworkStatus.ASSIGNED);
        long submitted = submissionRepository.countByStatus(SubmissionStatus.SUBMITTED) + submissionRepository.countByStatus(SubmissionStatus.LATE);
        long pending = submitted;
        long evaluated = submissionRepository.countByStatus(SubmissionStatus.EVALUATED);

        return HomeworkStatsDto.builder()
                .totalAssigned(totalAssigned)
                .totalSubmissions(submitted + evaluated)
                .pendingEvaluations(pending)
                .evaluatedCount(evaluated)
                .build();
    }

    private HomeworkDto toHomeworkDto(Homework h) {
        long subCount = submissionRepository.countByHomeworkId(h.getId());
        return HomeworkDto.builder()
                .id(h.getId())
                .classId(h.getSchoolClass().getId())
                .className(h.getSchoolClass().getName())
                .sectionId(h.getSection() != null ? h.getSection().getId() : null)
                .sectionName(h.getSection() != null ? h.getSection().getName() : "All Sections")
                .subjectId(h.getSubject().getId())
                .subjectName(h.getSubject().getName())
                .subjectCode(h.getSubject().getCode())
                .teacherId(h.getTeacher().getId())
                .teacherName(h.getTeacher().getUsername())
                .title(h.getTitle())
                .description(h.getDescription())
                .attachmentUrl(h.getAttachmentUrl())
                .assignedDate(h.getAssignedDate())
                .dueDate(h.getDueDate())
                .maxMarks(h.getMaxMarks())
                .status(h.getStatus())
                .submissionCount((int) subCount)
                .createdAt(h.getCreatedAt())
                .build();
    }

    private HomeworkSubmissionDto toSubmissionDto(HomeworkSubmission s) {
        return HomeworkSubmissionDto.builder()
                .id(s.getId())
                .homeworkId(s.getHomework().getId())
                .homeworkTitle(s.getHomework().getTitle())
                .studentId(s.getStudent().getId())
                .studentName(s.getStudent().getFirstName() + " " + s.getStudent().getLastName())
                .admissionNumber(s.getStudent().getAdmissionNumber())
                .rollNumber(s.getStudent().getRollNumber() != null ? Integer.valueOf(s.getStudent().getRollNumber()) : null)
                .submissionDate(s.getSubmissionDate())
                .submissionText(s.getSubmissionText())
                .attachmentUrl(s.getAttachmentUrl())
                .status(s.getStatus())
                .marksObtained(s.getMarksObtained())
                .maxMarks(s.getHomework().getMaxMarks())
                .teacherFeedback(s.getTeacherFeedback())
                .evaluatedAt(s.getEvaluatedAt())
                .evaluatedByName(s.getEvaluatedBy() != null ? s.getEvaluatedBy().getUsername() : null)
                .build();
    }
}
