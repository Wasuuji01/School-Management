package com.school.management.modules.examination.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.*;
import com.school.management.modules.academics.repository.*;
import com.school.management.modules.attendance.domain.AttendanceStatus;
import com.school.management.modules.attendance.repository.StudentAttendanceRepository;
import com.school.management.modules.examination.domain.*;
import com.school.management.modules.examination.dto.*;
import com.school.management.modules.examination.repository.*;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentParent;
import com.school.management.modules.student.domain.RelationType;
import com.school.management.modules.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExaminationService {

    private final ExamTermRepository examTermRepository;
    private final ExamAssessmentRepository examAssessmentRepository;
    private final StudentMarksRepository studentMarksRepository;
    private final CoscholasticActivityRepository coscholasticActivityRepository;
    private final StudentCoscholasticGradeRepository studentCoscholasticGradeRepository;
    private final StudentReportCardRepository studentReportCardRepository;

    private final AcademicYearRepository academicYearRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SubjectRepository subjectRepository;
    private final SectionRepository sectionRepository;
    private final RoomRepository roomRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final SchoolProfileRepository schoolProfileRepository;
    private final StudentAttendanceRepository studentAttendanceRepository;

    private final GradingEngine gradingEngine;
    private final AuditLogService auditLogService;

    // =========================================================================
    // 1. EXAM TERMS
    // =========================================================================

    @Transactional(readOnly = true)
    public List<ExamTermDto> getTermsByAcademicYear(Long academicYearId) {
        return examTermRepository.findByAcademicYearIdOrderByStartDateAsc(academicYearId)
                .stream().map(this::toExamTermDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExamTermDto getTermById(Long termId) {
        ExamTerm term = examTermRepository.findById(termId)
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + termId));
        return toExamTermDto(term);
    }

    @Transactional
    public ExamTermDto createTerm(CreateExamTermDto dto, String createdBy) {
        AcademicYear year = academicYearRepository.findById(dto.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic year not found with id: " + dto.getAcademicYearId()));

        ExamTerm term = ExamTerm.builder()
                .academicYear(year)
                .name(dto.getName())
                .code(dto.getCode().trim().toUpperCase())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .weightagePercentage(dto.getWeightagePercentage())
                .status(ExamTermStatus.DRAFT)
                .description(dto.getDescription())
                .createdBy(createdBy)
                .build();

        term = examTermRepository.save(term);
        auditLogService.logEvent(null, "CREATE", "EXAM_TERM", term.getId().toString(), "SUCCESS",
                "Created exam term " + term.getName(), "system");
        return toExamTermDto(term);
    }

    @Transactional
    public ExamTermDto updateTermStatus(Long termId, ExamTermStatus status, String updatedBy) {
        ExamTerm term = examTermRepository.findById(termId)
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + termId));

        term.setStatus(status);
        term.setUpdatedBy(updatedBy);
        term = examTermRepository.save(term);

        auditLogService.logEvent(null, "UPDATE_STATUS", "EXAM_TERM", term.getId().toString(), "SUCCESS",
                "Changed exam term status to " + status, "system");
        return toExamTermDto(term);
    }

    // =========================================================================
    // 2. ASSESSMENTS
    // =========================================================================

    @Transactional(readOnly = true)
    public List<ExamAssessmentDto> getAssessments(Long termId, Long classId, Long subjectId) {
        List<ExamAssessment> list;
        if (classId != null && subjectId != null) {
            list = examAssessmentRepository.findByExamTermIdAndSchoolClassIdAndSubjectId(termId, classId, subjectId);
        } else if (classId != null) {
            list = examAssessmentRepository.findByExamTermIdAndSchoolClassId(termId, classId);
        } else {
            list = examAssessmentRepository.findByExamTermId(termId);
        }
        return list.stream().map(this::toAssessmentDto).collect(Collectors.toList());
    }

    @Transactional
    public ExamAssessmentDto createAssessment(CreateExamAssessmentDto dto, String createdBy) {
        ExamTerm term = examTermRepository.findById(dto.getExamTermId())
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + dto.getExamTermId()));
        SchoolClass schoolClass = schoolClassRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + dto.getClassId()));
        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + dto.getSubjectId()));

        Room room = null;
        if (dto.getRoomId() != null) {
            room = roomRepository.findById(dto.getRoomId()).orElse(null);
        }

        ExamAssessment assessment = ExamAssessment.builder()
                .examTerm(term)
                .schoolClass(schoolClass)
                .subject(subject)
                .assessmentName(dto.getAssessmentName())
                .assessmentType(dto.getAssessmentType() != null ? dto.getAssessmentType() : AssessmentType.THEORY)
                .maxMarks(dto.getMaxMarks())
                .passMarks(dto.getPassMarks())
                .weightagePercentage(dto.getWeightagePercentage() != null ? dto.getWeightagePercentage() : new BigDecimal("100.00"))
                .examDate(dto.getExamDate())
                .room(room)
                .createdBy(createdBy)
                .build();

        assessment = examAssessmentRepository.save(assessment);
        auditLogService.logEvent(null, "CREATE", "EXAM_ASSESSMENT", assessment.getId().toString(), "SUCCESS",
                "Created assessment " + assessment.getAssessmentName() + " for " + subject.getName(), "system");
        return toAssessmentDto(assessment);
    }

    // =========================================================================
    // 3. STUDENT MARKS
    // =========================================================================

    @Transactional(readOnly = true)
    public List<StudentMarksDto> getMarksByAssessmentAndSection(Long assessmentId, Long sectionId) {
        ExamAssessment assessment = examAssessmentRepository.findById(assessmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assessment not found with id: " + assessmentId));

        List<Student> students = studentRepository.findBySchoolClassIdAndSectionIdOrderByRollNumberAsc(
                assessment.getSchoolClass().getId(), sectionId);

        Map<Long, StudentMarks> marksMap = studentMarksRepository.findByAssessmentIdAndSectionId(assessmentId, sectionId)
                .stream().collect(Collectors.toMap(m -> m.getStudent().getId(), m -> m));

        return students.stream().map(st -> {
            StudentMarks existing = marksMap.get(st.getId());
            return StudentMarksDto.builder()
                    .id(existing != null ? existing.getId() : null)
                    .assessmentId(assessment.getId())
                    .assessmentName(assessment.getAssessmentName())
                    .studentId(st.getId())
                    .studentName(st.getFirstName() + " " + st.getLastName())
                    .admissionNumber(st.getAdmissionNumber())
                    .rollNumber(st.getRollNumber() != null ? Integer.valueOf(st.getRollNumber()) : null)
                    .marksObtained(existing != null ? existing.getMarksObtained() : null)
                    .maxMarks(assessment.getMaxMarks())
                    .passMarks(assessment.getPassMarks())
                    .grade(existing != null ? existing.getGrade() : null)
                    .absent(existing != null && existing.isAbsent())
                    .remarks(existing != null ? existing.getRemarks() : null)
                    .enteredByName(existing != null && existing.getEnteredBy() != null ? existing.getEnteredBy().getUsername() : null)
                    .enteredAt(existing != null ? existing.getEnteredAt() : null)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public List<StudentMarksDto> saveBatchMarks(BatchMarksEntryRequestDto request, Long currentUserId, String currentUsername) {
        ExamAssessment assessment = examAssessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Assessment not found with id: " + request.getAssessmentId()));

        final User enteredBy = currentUserId != null ? userRepository.findById(currentUserId).orElse(null) : null;
        final String enteredByName = enteredBy != null ? enteredBy.getUsername() : currentUsername;

        List<StudentMarks> savedRecords = new ArrayList<>();
        for (BatchMarksEntryItemDto entry : request.getMarksEntries()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + entry.getStudentId()));

            // Validation: marks cannot exceed maximum marks
            if (!entry.isAbsent() && entry.getMarksObtained() != null) {
                if (entry.getMarksObtained().compareTo(assessment.getMaxMarks()) > 0) {
                    throw new IllegalArgumentException("Marks obtained (" + entry.getMarksObtained() + 
                            ") exceeds maximum marks (" + assessment.getMaxMarks() + ") for student " + student.getAdmissionNumber());
                }
                if (entry.getMarksObtained().compareTo(BigDecimal.ZERO) < 0) {
                    throw new IllegalArgumentException("Marks obtained cannot be negative");
                }
            }

            StudentMarks marks = studentMarksRepository.findByAssessmentIdAndStudentId(assessment.getId(), student.getId())
                    .orElse(StudentMarks.builder()
                            .assessment(assessment)
                            .student(student)
                            .build());

            marks.setAbsent(entry.isAbsent());
            marks.setRemarks(entry.getRemarks());
            marks.setEnteredBy(enteredBy);
            marks.setEnteredAt(LocalDateTime.now());
            marks.setUpdatedBy(currentUsername);

            if (entry.isAbsent()) {
                marks.setMarksObtained(BigDecimal.ZERO);
                marks.setGrade("AB");
            } else if (entry.getMarksObtained() != null) {
                marks.setMarksObtained(entry.getMarksObtained());
                marks.setGrade(gradingEngine.calculateScholasticGrade(entry.getMarksObtained(), assessment.getMaxMarks()));
            } else {
                marks.setMarksObtained(null);
                marks.setGrade(null);
            }

            savedRecords.add(studentMarksRepository.save(marks));
        }

        auditLogService.logEvent(currentUserId, "BATCH_MARKS_ENTRY", "EXAM_ASSESSMENT", assessment.getId().toString(),
                "SUCCESS", "Recorded batch marks for " + savedRecords.size() + " students in " + assessment.getAssessmentName(), "system");

        return savedRecords.stream().map(sm -> StudentMarksDto.builder()
                .id(sm.getId())
                .assessmentId(assessment.getId())
                .assessmentName(assessment.getAssessmentName())
                .studentId(sm.getStudent().getId())
                .studentName(sm.getStudent().getFirstName() + " " + sm.getStudent().getLastName())
                .admissionNumber(sm.getStudent().getAdmissionNumber())
                .rollNumber(sm.getStudent().getRollNumber() != null ? Integer.valueOf(sm.getStudent().getRollNumber()) : null)
                .marksObtained(sm.getMarksObtained())
                .maxMarks(assessment.getMaxMarks())
                .passMarks(assessment.getPassMarks())
                .grade(sm.getGrade())
                .absent(sm.isAbsent())
                .remarks(sm.getRemarks())
                .enteredByName(enteredByName)
                .enteredAt(sm.getEnteredAt())
                .build()).collect(Collectors.toList());
    }

    // =========================================================================
    // 4. CO-SCHOLASTIC ACTIVITIES & GRADES
    // =========================================================================

    @Transactional(readOnly = true)
    public List<CoscholasticActivityDto> getCoscholasticActivities() {
        return coscholasticActivityRepository.findAllByOrderByDisplayOrderAsc()
                .stream().map(this::toActivityDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentCoscholasticGradeDto> getStudentCoscholasticGrades(Long termId, Long studentId) {
        return studentCoscholasticGradeRepository.findByExamTermIdAndStudentId(termId, studentId)
                .stream().map(this::toCoscholasticGradeDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentCoscholasticGradeDto> getCoscholasticGradesBySection(Long termId, Long sectionId) {
        return studentCoscholasticGradeRepository.findByExamTermIdAndStudentSectionId(termId, sectionId)
                .stream().map(this::toCoscholasticGradeDto).collect(Collectors.toList());
    }

    @Transactional
    public void saveBatchCoscholasticGrades(BatchCoscholasticEntryRequestDto request, String currentUsername) {
        ExamTerm term = examTermRepository.findById(request.getExamTermId())
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + request.getExamTermId()));
        CoscholasticActivity activity = coscholasticActivityRepository.findById(request.getActivityId())
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + request.getActivityId()));

        for (BatchCoscholasticItemDto item : request.getGradeEntries()) {
            Student student = studentRepository.findById(item.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + item.getStudentId()));

            StudentCoscholasticGrade grade = studentCoscholasticGradeRepository
                    .findByExamTermIdAndStudentIdAndActivityId(term.getId(), student.getId(), activity.getId())
                    .orElse(StudentCoscholasticGrade.builder()
                            .examTerm(term)
                            .student(student)
                            .activity(activity)
                            .createdBy(currentUsername)
                            .build());

            grade.setGrade(item.getGrade().trim().toUpperCase());
            grade.setRemarks(item.getRemarks());
            grade.setUpdatedBy(currentUsername);
            studentCoscholasticGradeRepository.save(grade);
        }

        auditLogService.logEvent(null, "BATCH_COSCHOLASTIC_ENTRY", "EXAM_TERM", term.getId().toString(),
                "SUCCESS", "Recorded co-scholastic grades for activity " + activity.getName(), "system");
    }

    // =========================================================================
    // 5. REPORT CARDS (COMPILATION & FULL CBSE MARKSHEET)
    // =========================================================================

    @Transactional
    public List<StudentReportCardDto> compileAndPublishReportCards(Long termId, Long classId, Long sectionId, String currentUsername) {
        ExamTerm term = examTermRepository.findById(termId)
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + termId));
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + classId));
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found with id: " + sectionId));

        List<Student> students = studentRepository.findBySchoolClassIdAndSectionIdOrderByRollNumberAsc(classId, sectionId);
        List<ExamAssessment> assessments = examAssessmentRepository.findByExamTermIdAndSchoolClassId(termId, classId);

        List<StudentReportCard> compiledReports = new ArrayList<>();

        for (Student student : students) {
            List<StudentMarks> studentMarksList = studentMarksRepository.findByExamTermIdAndStudentId(termId, student.getId());
            Map<Long, StudentMarks> marksByAssessmentId = studentMarksList.stream()
                    .collect(Collectors.toMap(m -> m.getAssessment().getId(), m -> m));

            BigDecimal studentTotalObtained = BigDecimal.ZERO;
            BigDecimal studentMaxMarks = BigDecimal.ZERO;
            List<Boolean> subjectPasses = new ArrayList<>();

            // Group assessments by subject
            Map<Long, List<ExamAssessment>> subjectAssessments = assessments.stream()
                    .collect(Collectors.groupingBy(a -> a.getSubject().getId()));

            for (Map.Entry<Long, List<ExamAssessment>> entry : subjectAssessments.entrySet()) {
                BigDecimal subjObtained = BigDecimal.ZERO;
                BigDecimal subjMax = BigDecimal.ZERO;
                for (ExamAssessment ea : entry.getValue()) {
                    StudentMarks sm = marksByAssessmentId.get(ea.getId());
                    if (sm != null && !sm.isAbsent() && sm.getMarksObtained() != null) {
                        subjObtained = subjObtained.add(sm.getMarksObtained());
                    }
                    subjMax = subjMax.add(ea.getMaxMarks());
                }
                studentTotalObtained = studentTotalObtained.add(subjObtained);
                studentMaxMarks = studentMaxMarks.add(subjMax);

                // Pass threshold is 33% per subject
                boolean passed = subjMax.compareTo(BigDecimal.ZERO) > 0 &&
                        subjObtained.multiply(BigDecimal.valueOf(100)).divide(subjMax, 2, RoundingMode.HALF_UP)
                                .compareTo(BigDecimal.valueOf(33.00)) >= 0;
                subjectPasses.add(passed);
            }

            BigDecimal percentage = BigDecimal.ZERO;
            if (studentMaxMarks.compareTo(BigDecimal.ZERO) > 0) {
                percentage = studentTotalObtained.multiply(BigDecimal.valueOf(100))
                        .divide(studentMaxMarks, 2, RoundingMode.HALF_UP);
            }

            String overallGrade = gradingEngine.calculateScholasticGrade(studentTotalObtained, studentMaxMarks);
            BigDecimal cgpa = gradingEngine.calculateGradePoint(overallGrade);
            ResultStatus resultStatus = gradingEngine.determineResultStatus(subjectPasses);

            // Attendance calculations
            long presentDays = studentAttendanceRepository.countByStudentIdAndStatus(student.getId(), AttendanceStatus.PRESENT);
            long totalDays = studentAttendanceRepository.countByStudentId(student.getId());
            if (totalDays == 0) {
                totalDays = 90; // Default working days in term if unrecorded
                presentDays = 85;
            }

            StudentReportCard reportCard = studentReportCardRepository.findByExamTermIdAndStudentId(termId, student.getId())
                    .orElse(StudentReportCard.builder()
                            .examTerm(term)
                            .student(student)
                            .schoolClass(schoolClass)
                            .section(section)
                            .createdBy(currentUsername)
                            .build());

            reportCard.setTotalMarksObtained(studentTotalObtained);
            reportCard.setMaxPossibleMarks(studentMaxMarks);
            reportCard.setPercentage(percentage);
            reportCard.setOverallGrade(overallGrade);
            reportCard.setCgpa(cgpa);
            reportCard.setAttendanceDaysPresent((int) presentDays);
            reportCard.setTotalWorkingDays((int) totalDays);
            reportCard.setResultStatus(resultStatus);
            reportCard.setPublished(true);
            reportCard.setPublishedAt(LocalDateTime.now());
            reportCard.setUpdatedBy(currentUsername);

            if (reportCard.getClassTeacherRemarks() == null) {
                if (percentage.compareTo(BigDecimal.valueOf(90.0)) >= 0) {
                    reportCard.setClassTeacherRemarks("Exceptional scholastic achievement and all-round excellence. Keep up the high standard!");
                } else if (percentage.compareTo(BigDecimal.valueOf(75.0)) >= 0) {
                    reportCard.setClassTeacherRemarks("Commendable performance across all disciplines. Steady consistency demonstrated.");
                } else if (percentage.compareTo(BigDecimal.valueOf(50.0)) >= 0) {
                    reportCard.setClassTeacherRemarks("Good overall effort. Greater focus on internal practicals and revision recommended.");
                } else {
                    reportCard.setClassTeacherRemarks("Needs dedicated remedial guidance and structured study schedule.");
                }
            }

            compiledReports.add(studentReportCardRepository.save(reportCard));
        }

        // Compute Class Ranks based on total marks obtained (descending)
        compiledReports.sort((a, b) -> b.getTotalMarksObtained().compareTo(a.getTotalMarksObtained()));
        for (int rank = 0; rank < compiledReports.size(); rank++) {
            StudentReportCard rc = compiledReports.get(rank);
            rc.setClassRank(rank + 1);
            studentReportCardRepository.save(rc);
        }

        auditLogService.logEvent(null, "PUBLISH_RESULTS", "EXAM_TERM", term.getId().toString(),
                "SUCCESS", "Compiled and published report cards for " + compiledReports.size() + " students in " +
                        schoolClass.getName() + " " + section.getName(), "system");

        return compiledReports.stream().map(this::toReportCardDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentReportCardDto> getReportCardsBySection(Long termId, Long classId, Long sectionId) {
        return studentReportCardRepository.findByExamTermIdAndSchoolClassIdAndSectionIdOrderByClassRankAsc(termId, classId, sectionId)
                .stream().map(this::toReportCardDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CBSEFullReportCardDto getFullCBSEReportCard(Long termId, Long studentId) {
        ExamTerm term = examTermRepository.findById(termId)
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + termId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentId));

        SchoolProfile schoolProfile = schoolProfileRepository.findFirstByOrderByIdAsc()
                .orElse(SchoolProfile.builder()
                        .schoolName("Delhi Public School, R.K. Puram")
                        .affiliationNumber("2130001")
                        .schoolCode("80001")
                        .board("CBSE")
                        .city("New Delhi")
                        .state("Delhi")
                        .build());

        StudentReportCard reportCard = studentReportCardRepository.findByExamTermIdAndStudentId(termId, studentId)
                .orElse(null);

        // Fetch scholastic assessments & student marks
        List<ExamAssessment> assessments = examAssessmentRepository.findByExamTermIdAndSchoolClassId(
                termId, student.getSchoolClass().getId());
        List<StudentMarks> marksList = studentMarksRepository.findByExamTermIdAndStudentId(termId, studentId);
        Map<Long, StudentMarks> marksMap = marksList.stream()
                .collect(Collectors.toMap(m -> m.getAssessment().getId(), m -> m));

        // Group by subject and build SubjectMarksheetItemDto
        Map<Long, List<ExamAssessment>> bySubject = assessments.stream()
                .collect(Collectors.groupingBy(a -> a.getSubject().getId()));

        List<SubjectMarksheetItemDto> scholasticResults = new ArrayList<>();
        for (Map.Entry<Long, List<ExamAssessment>> entry : bySubject.entrySet()) {
            Subject subject = entry.getValue().get(0).getSubject();
            BigDecimal theoryObtained = BigDecimal.ZERO;
            BigDecimal theoryMax = BigDecimal.ZERO;
            BigDecimal internalObtained = BigDecimal.ZERO;
            BigDecimal internalMax = BigDecimal.ZERO;

            for (ExamAssessment ea : entry.getValue()) {
                StudentMarks sm = marksMap.get(ea.getId());
                BigDecimal score = (sm != null && !sm.isAbsent() && sm.getMarksObtained() != null) ? sm.getMarksObtained() : BigDecimal.ZERO;

                if (ea.getAssessmentType() == AssessmentType.THEORY) {
                    theoryObtained = theoryObtained.add(score);
                    theoryMax = theoryMax.add(ea.getMaxMarks());
                } else {
                    internalObtained = internalObtained.add(score);
                    internalMax = internalMax.add(ea.getMaxMarks());
                }
            }

            BigDecimal totalObtained = theoryObtained.add(internalObtained);
            BigDecimal totalMax = theoryMax.add(internalMax);
            String grade = gradingEngine.calculateScholasticGrade(totalObtained, totalMax);
            BigDecimal gp = gradingEngine.calculateGradePoint(grade);
            boolean passed = totalMax.compareTo(BigDecimal.ZERO) > 0 &&
                    totalObtained.multiply(BigDecimal.valueOf(100)).divide(totalMax, 2, RoundingMode.HALF_UP)
                            .compareTo(BigDecimal.valueOf(33.00)) >= 0;

            scholasticResults.add(SubjectMarksheetItemDto.builder()
                    .subjectId(subject.getId())
                    .subjectCode(subject.getCode())
                    .subjectName(subject.getName())
                    .theoryMarksObtained(theoryObtained)
                    .theoryMaxMarks(theoryMax)
                    .internalMarksObtained(internalObtained)
                    .internalMaxMarks(internalMax)
                    .totalMarksObtained(totalObtained)
                    .totalMaxMarks(totalMax)
                    .grade(grade)
                    .gradePoint(gp)
                    .passed(passed)
                    .build());
        }

        // Fetch co-scholastic grades
        List<StudentCoscholasticGradeDto> coscholasticResults = studentCoscholasticGradeRepository
                .findByExamTermIdAndStudentId(termId, studentId)
                .stream().map(this::toCoscholasticGradeDto).collect(Collectors.toList());

        // Attendance
        int daysPresent = reportCard != null ? reportCard.getAttendanceDaysPresent() : 88;
        int totalWorking = reportCard != null ? reportCard.getTotalWorkingDays() : 92;
        BigDecimal attPercentage = totalWorking > 0 ?
                BigDecimal.valueOf(daysPresent).multiply(BigDecimal.valueOf(100))
                        .divide(BigDecimal.valueOf(totalWorking), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;

        String motherName = "N/A";
        String fatherName = "N/A";
        if (student.getStudentParents() != null) {
            for (StudentParent sp : student.getStudentParents()) {
                if (sp.getParent() != null) {
                    String pName = sp.getParent().getFirstName() + " " + sp.getParent().getLastName();
                    if (sp.getParent().getRelationType() == RelationType.MOTHER) {
                        motherName = pName;
                    } else if (sp.getParent().getRelationType() == RelationType.FATHER) {
                        fatherName = pName;
                    }
                }
            }
        }

        return CBSEFullReportCardDto.builder()
                .schoolName(schoolProfile.getSchoolName())
                .affiliationNumber(schoolProfile.getAffiliationNumber())
                .schoolCode(schoolProfile.getSchoolCode())
                .board(schoolProfile.getBoard())
                .schoolAddress(schoolProfile.getAddress() + ", " + schoolProfile.getCity() + ", " + schoolProfile.getState())
                .schoolEmail(schoolProfile.getEmail())
                .schoolPhone(schoolProfile.getPhone())
                .schoolLogoUrl(schoolProfile.getLogoUrl())
                .academicYearName(term.getAcademicYear().getName())
                .examTermName(term.getName())
                .examTermCode(term.getCode())
                .studentId(student.getId())
                .studentName(student.getFirstName() + " " + student.getLastName())
                .admissionNumber(student.getAdmissionNumber())
                .rollNumber(student.getRollNumber() != null ? Integer.valueOf(student.getRollNumber()) : null)
                .className(student.getSchoolClass().getName())
                .sectionName(student.getSection().getName())
                .apaarId(student.getApaarId())
                .pen(student.getPenNumber())
                .dateOfBirth(student.getDateOfBirth())
                .motherName(motherName)
                .fatherName(fatherName)
                .scholasticResults(scholasticResults)
                .totalMarksObtained(reportCard != null ? reportCard.getTotalMarksObtained() : BigDecimal.ZERO)
                .maxPossibleMarks(reportCard != null ? reportCard.getMaxPossibleMarks() : BigDecimal.ZERO)
                .overallPercentage(reportCard != null ? reportCard.getPercentage() : BigDecimal.ZERO)
                .overallGrade(reportCard != null ? reportCard.getOverallGrade() : "N/A")
                .cgpa(reportCard != null ? reportCard.getCgpa() : BigDecimal.ZERO)
                .classRank(reportCard != null ? reportCard.getClassRank() : 1)
                .coscholasticResults(coscholasticResults)
                .attendanceDaysPresent(daysPresent)
                .totalWorkingDays(totalWorking)
                .attendancePercentage(attPercentage)
                .classTeacherRemarks(reportCard != null ? reportCard.getClassTeacherRemarks() : "Good effort.")
                .resultStatus(reportCard != null ? reportCard.getResultStatus() : ResultStatus.PASSED)
                .published(reportCard != null && reportCard.isPublished())
                .publishedAt(reportCard != null ? reportCard.getPublishedAt() : null)
                .build();
    }

    // =========================================================================
    // 6. CLASS ANALYTICS
    // =========================================================================

    @Transactional(readOnly = true)
    public ExamClassAnalyticsDto getClassAnalytics(Long termId, Long classId) {
        ExamTerm term = examTermRepository.findById(termId)
                .orElseThrow(() -> new ResourceNotFoundException("ExamTerm not found with id: " + termId));
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with id: " + classId));

        List<StudentReportCard> reportCards = studentReportCardRepository.findByExamTermIdAndSchoolClassId(termId, classId);
        List<ExamAssessment> assessments = examAssessmentRepository.findByExamTermIdAndSchoolClassId(termId, classId);
        List<StudentMarks> marksList = studentMarksRepository.findByExamTermIdAndClassId(termId, classId);

        int total = reportCards.size();
        long passed = reportCards.stream().filter(r -> r.getResultStatus() == ResultStatus.PASSED || r.getResultStatus() == ResultStatus.PROMOTED).count();
        long compartment = reportCards.stream().filter(r -> r.getResultStatus() == ResultStatus.COMPARTMENT).count();
        long failed = reportCards.stream().filter(r -> r.getResultStatus() == ResultStatus.FAILED).count();

        BigDecimal passPct = total > 0 ?
                BigDecimal.valueOf(passed).multiply(BigDecimal.valueOf(100))
                        .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;

        BigDecimal avgPct = total > 0 ?
                reportCards.stream().map(StudentReportCard::getPercentage).reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;

        BigDecimal highestPct = reportCards.stream().map(StudentReportCard::getPercentage)
                .max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);

        String topper = reportCards.stream()
                .filter(r -> r.getPercentage().compareTo(highestPct) == 0)
                .findFirst()
                .map(r -> r.getStudent().getFirstName() + " " + r.getStudent().getLastName())
                .orElse("N/A");

        // Subject Analytics
        Map<Long, List<ExamAssessment>> bySubject = assessments.stream()
                .collect(Collectors.groupingBy(a -> a.getSubject().getId()));

        List<ExamSubjectAnalyticsDto> subjectAnalytics = new ArrayList<>();
        for (Map.Entry<Long, List<ExamAssessment>> entry : bySubject.entrySet()) {
            Subject subject = entry.getValue().get(0).getSubject();
            List<Long> assessmentIds = entry.getValue().stream().map(ExamAssessment::getId).toList();
            List<StudentMarks> subjMarks = marksList.stream()
                    .filter(sm -> assessmentIds.contains(sm.getAssessment().getId()) && !sm.isAbsent() && sm.getMarksObtained() != null)
                    .toList();

            BigDecimal maxMarks = entry.getValue().stream().map(ExamAssessment::getMaxMarks)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal avgMarks = subjMarks.isEmpty() ? BigDecimal.ZERO :
                    subjMarks.stream().map(StudentMarks::getMarksObtained).reduce(BigDecimal.ZERO, BigDecimal::add)
                            .divide(BigDecimal.valueOf(subjMarks.size()), 2, RoundingMode.HALF_UP);

            BigDecimal high = subjMarks.stream().map(StudentMarks::getMarksObtained).max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            BigDecimal low = subjMarks.stream().map(StudentMarks::getMarksObtained).min(BigDecimal::compareTo).orElse(BigDecimal.ZERO);

            long subjPassed = subjMarks.stream().filter(sm -> sm.getMarksObtained().compareTo(sm.getAssessment().getPassMarks()) >= 0).count();
            BigDecimal subjPassPct = subjMarks.isEmpty() ? BigDecimal.ZERO :
                    BigDecimal.valueOf(subjPassed).multiply(BigDecimal.valueOf(100))
                            .divide(BigDecimal.valueOf(subjMarks.size()), 2, RoundingMode.HALF_UP);

            subjectAnalytics.add(ExamSubjectAnalyticsDto.builder()
                    .subjectId(subject.getId())
                    .subjectCode(subject.getCode())
                    .subjectName(subject.getName())
                    .averageMarks(avgMarks)
                    .maxMarks(maxMarks)
                    .highestMarks(high)
                    .lowestMarks(low)
                    .passPercentage(subjPassPct)
                    .totalStudents(subjMarks.size())
                    .build());
        }

        return ExamClassAnalyticsDto.builder()
                .examTermId(term.getId())
                .examTermName(term.getName())
                .classId(schoolClass.getId())
                .className(schoolClass.getName())
                .totalStudents(total)
                .passedStudents((int) passed)
                .compartmentStudents((int) compartment)
                .failedStudents((int) failed)
                .overallPassPercentage(passPct)
                .classAveragePercentage(avgPct)
                .highestPercentage(highestPct)
                .topperStudentName(topper)
                .subjectAnalytics(subjectAnalytics)
                .build();
    }

    // =========================================================================
    // MAPPERS
    // =========================================================================

    private ExamTermDto toExamTermDto(ExamTerm term) {
        return ExamTermDto.builder()
                .id(term.getId())
                .academicYearId(term.getAcademicYear().getId())
                .academicYearName(term.getAcademicYear().getName())
                .name(term.getName())
                .code(term.getCode())
                .startDate(term.getStartDate())
                .endDate(term.getEndDate())
                .weightagePercentage(term.getWeightagePercentage())
                .status(term.getStatus())
                .description(term.getDescription())
                .createdAt(term.getCreatedAt())
                .build();
    }

    private ExamAssessmentDto toAssessmentDto(ExamAssessment a) {
        return ExamAssessmentDto.builder()
                .id(a.getId())
                .examTermId(a.getExamTerm().getId())
                .examTermName(a.getExamTerm().getName())
                .classId(a.getSchoolClass().getId())
                .className(a.getSchoolClass().getName())
                .subjectId(a.getSubject().getId())
                .subjectCode(a.getSubject().getCode())
                .subjectName(a.getSubject().getName())
                .assessmentName(a.getAssessmentName())
                .assessmentType(a.getAssessmentType())
                .maxMarks(a.getMaxMarks())
                .passMarks(a.getPassMarks())
                .weightagePercentage(a.getWeightagePercentage())
                .examDate(a.getExamDate())
                .roomId(a.getRoom() != null ? a.getRoom().getId() : null)
                .roomNumber(a.getRoom() != null ? a.getRoom().getRoomNumber() : null)
                .build();
    }

    private CoscholasticActivityDto toActivityDto(CoscholasticActivity ca) {
        return CoscholasticActivityDto.builder()
                .id(ca.getId())
                .name(ca.getName())
                .code(ca.getCode())
                .category(ca.getCategory())
                .scale(ca.getScale())
                .displayOrder(ca.getDisplayOrder())
                .build();
    }

    private StudentCoscholasticGradeDto toCoscholasticGradeDto(StudentCoscholasticGrade g) {
        return StudentCoscholasticGradeDto.builder()
                .id(g.getId())
                .examTermId(g.getExamTerm().getId())
                .studentId(g.getStudent().getId())
                .studentName(g.getStudent().getFirstName() + " " + g.getStudent().getLastName())
                .admissionNumber(g.getStudent().getAdmissionNumber())
                .activityId(g.getActivity().getId())
                .activityName(g.getActivity().getName())
                .activityCode(g.getActivity().getCode())
                .grade(g.getGrade())
                .remarks(g.getRemarks())
                .build();
    }

    private StudentReportCardDto toReportCardDto(StudentReportCard r) {
        return StudentReportCardDto.builder()
                .id(r.getId())
                .examTermId(r.getExamTerm().getId())
                .examTermName(r.getExamTerm().getName())
                .examTermCode(r.getExamTerm().getCode())
                .studentId(r.getStudent().getId())
                .studentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName())
                .admissionNumber(r.getStudent().getAdmissionNumber())
                .rollNumber(r.getStudent().getRollNumber() != null ? Integer.valueOf(r.getStudent().getRollNumber()) : null)
                .classId(r.getSchoolClass().getId())
                .className(r.getSchoolClass().getName())
                .sectionId(r.getSection().getId())
                .sectionName(r.getSection().getName())
                .totalMarksObtained(r.getTotalMarksObtained())
                .maxPossibleMarks(r.getMaxPossibleMarks())
                .percentage(r.getPercentage())
                .overallGrade(r.getOverallGrade())
                .cgpa(r.getCgpa())
                .classRank(r.getClassRank())
                .attendanceDaysPresent(r.getAttendanceDaysPresent())
                .totalWorkingDays(r.getTotalWorkingDays())
                .classTeacherRemarks(r.getClassTeacherRemarks())
                .resultStatus(r.getResultStatus())
                .published(r.isPublished())
                .publishedAt(r.getPublishedAt())
                .build();
    }
}
