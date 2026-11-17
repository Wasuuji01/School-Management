package com.school.management.modules.finance.service;

import com.school.management.common.exception.BusinessRuleException;
import com.school.management.common.exception.DuplicateResourceException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.finance.domain.*;
import com.school.management.modules.finance.dto.*;
import com.school.management.modules.finance.repository.*;
import com.school.management.modules.student.domain.Parent;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.repository.StudentRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class FinanceService {

    private final FeeHeadRepository feeHeadRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final FeeConcessionRepository feeConcessionRepository;
    private final StudentFeeAllocationRepository allocationRepository;
    private final FeePaymentRepository paymentRepository;
    private final FeePaymentItemRepository paymentItemRepository;
    private final StudentRepository studentRepository;
    private final AcademicYearRepository academicYearRepository;
    private final SchoolClassRepository classRepository;
    private final AuditLogService auditLogService;

    public FinanceService(FeeHeadRepository feeHeadRepository,
                          FeeStructureRepository feeStructureRepository,
                          FeeConcessionRepository feeConcessionRepository,
                          StudentFeeAllocationRepository allocationRepository,
                          FeePaymentRepository paymentRepository,
                          FeePaymentItemRepository paymentItemRepository,
                          StudentRepository studentRepository,
                          AcademicYearRepository academicYearRepository,
                          SchoolClassRepository classRepository,
                          AuditLogService auditLogService) {
        this.feeHeadRepository = feeHeadRepository;
        this.feeStructureRepository = feeStructureRepository;
        this.feeConcessionRepository = feeConcessionRepository;
        this.allocationRepository = allocationRepository;
        this.paymentRepository = paymentRepository;
        this.paymentItemRepository = paymentItemRepository;
        this.studentRepository = studentRepository;
        this.academicYearRepository = academicYearRepository;
        this.classRepository = classRepository;
        this.auditLogService = auditLogService;
    }

    // --- FEE HEADS ---
    @Transactional(readOnly = true)
    public List<FeeHeadDto> getFeeHeads() {
        return feeHeadRepository.findAll().stream()
                .map(FeeHeadDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public FeeHeadDto createFeeHead(CreateFeeHeadDto dto, String actor) {
        if (feeHeadRepository.existsByCode(dto.getCode().toUpperCase().trim())) {
            throw new DuplicateResourceException("Fee head already exists with code: " + dto.getCode());
        }

        FeeHead head = FeeHead.builder()
                .name(dto.getName().trim())
                .code(dto.getCode().toUpperCase().trim())
                .description(dto.getDescription())
                .feePeriod(dto.getFeePeriod())
                .refundable(dto.isRefundable())
                .build();

        FeeHead saved = feeHeadRepository.save(head);

        auditLogService.logEvent(null, "CREATE", "FEE_HEAD", saved.getId().toString(), "SUCCESS",
                "Created fee head " + saved.getCode(), "127.0.0.1");

        return FeeHeadDto.fromEntity(saved);
    }

    // --- FEE STRUCTURES ---
    @Transactional(readOnly = true)
    public List<FeeStructureDto> getFeeStructures(Long classId, Long academicYearId) {
        Long yearId = academicYearId;
        if (yearId == null) {
            yearId = academicYearRepository.findByIsCurrentTrue()
                    .map(AcademicYear::getId)
                    .orElse(null);
        }

        List<FeeStructure> list;
        if (classId != null && yearId != null) {
            list = feeStructureRepository.findBySchoolClassIdAndAcademicYearId(classId, yearId);
        } else if (yearId != null) {
            list = feeStructureRepository.findByAcademicYearId(yearId);
        } else {
            list = feeStructureRepository.findAll();
        }

        return list.stream().map(FeeStructureDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public FeeStructureDto createFeeStructure(CreateFeeStructureDto dto, String actor) {
        AcademicYear year = academicYearRepository.findById(dto.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("Academic Year not found with ID: " + dto.getAcademicYearId()));
        SchoolClass sc = classRepository.findById(dto.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found with ID: " + dto.getClassId()));
        FeeHead head = feeHeadRepository.findById(dto.getFeeHeadId())
                .orElseThrow(() -> new ResourceNotFoundException("Fee Head not found with ID: " + dto.getFeeHeadId()));

        if (feeStructureRepository.existsByAcademicYearIdAndSchoolClassIdAndFeeHeadId(year.getId(), sc.getId(), head.getId())) {
            throw new DuplicateResourceException("Fee structure already exists for class " + sc.getName() + " and head " + head.getCode());
        }

        FeeStructure struct = FeeStructure.builder()
                .academicYear(year)
                .schoolClass(sc)
                .feeHead(head)
                .amount(dto.getAmount())
                .dueDate(dto.getDueDate() != null ? dto.getDueDate() : LocalDate.now().plusMonths(1))
                .build();

        FeeStructure saved = feeStructureRepository.save(struct);

        auditLogService.logEvent(null, "CREATE", "FEE_STRUCTURE", saved.getId().toString(), "SUCCESS",
                "Configured fee structure for " + sc.getName() + " - " + head.getCode() + " (Rs " + dto.getAmount() + ")", "127.0.0.1");

        return FeeStructureDto.fromEntity(saved);
    }

    // --- CONCESSIONS ---
    @Transactional(readOnly = true)
    public List<FeeConcessionDto> getConcessions() {
        return feeConcessionRepository.findAll().stream()
                .map(FeeConcessionDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public FeeConcessionDto createConcession(CreateFeeConcessionDto dto, String actor) {
        if (feeConcessionRepository.existsByCode(dto.getCode().toUpperCase().trim())) {
            throw new DuplicateResourceException("Fee concession already exists with code: " + dto.getCode());
        }

        FeeConcession concession = FeeConcession.builder()
                .name(dto.getName().trim())
                .code(dto.getCode().toUpperCase().trim())
                .concessionType(dto.getConcessionType())
                .concessionValue(dto.getConcessionValue())
                .description(dto.getDescription())
                .active(true)
                .build();

        FeeConcession saved = feeConcessionRepository.save(concession);
        return FeeConcessionDto.fromEntity(saved);
    }

    // --- STUDENT FEE DUES ---
    @Transactional(readOnly = true)
    public List<StudentFeeAllocationDto> getStudentDues(Long studentId, Long academicYearId) {
        List<StudentFeeAllocation> allocations;
        if (academicYearId != null) {
            allocations = allocationRepository.findByStudentIdAndAcademicYearIdOrderByDueDateAsc(studentId, academicYearId);
        } else {
            allocations = allocationRepository.findByStudentIdOrderByDueDateAsc(studentId);
        }
        return allocations.stream().map(StudentFeeAllocationDto::fromEntity).collect(Collectors.toList());
    }

    // --- PAYMENT COLLECTION & RECEIPTS ---
    @Transactional
    public FeeReceiptDto collectPayment(CollectFeePaymentRequestDto req, String cashierUsername) {
        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + req.getStudentId()));

        AcademicYear academicYear = student.getAcademicYear() != null
                ? student.getAcademicYear()
                : academicYearRepository.findByIsCurrentTrue()
                .orElseThrow(() -> new ResourceNotFoundException("No active academic year found"));

        // Validate item amounts match totalAmount
        BigDecimal calculatedTotal = req.getItems().stream()
                .map(PaymentAllocationItemDto::getAmountPaid)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (calculatedTotal.compareTo(req.getTotalAmount()) != 0) {
            throw new BusinessRuleException("Total payment amount (" + req.getTotalAmount() + ") does not match sum of allocated items (" + calculatedTotal + ")");
        }

        // Generate receipt number
        long count = paymentRepository.count() + 1;
        String yearStr = String.valueOf(LocalDate.now().getYear());
        String receiptNumber = String.format("REC-%s-%04d", yearStr, count);

        FeePayment payment = FeePayment.builder()
                .receiptNumber(receiptNumber)
                .student(student)
                .academicYear(academicYear)
                .totalAmountPaid(req.getTotalAmount())
                .paymentMode(req.getPaymentMode())
                .transactionReference(req.getTransactionReference())
                .paymentDate(req.getPaymentDate() != null ? req.getPaymentDate() : LocalDate.now())
                .remarks(req.getRemarks())
                .cashierUsername(cashierUsername)
                .build();

        FeePayment savedPayment = paymentRepository.save(payment);

        List<FeePaymentItem> paymentItems = new ArrayList<>();

        for (PaymentAllocationItemDto itemDto : req.getItems()) {
            StudentFeeAllocation allocation = allocationRepository.findById(itemDto.getAllocationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Fee allocation not found with ID: " + itemDto.getAllocationId()));

            if (!allocation.getStudent().getId().equals(student.getId())) {
                throw new BusinessRuleException("Fee allocation " + itemDto.getAllocationId() + " does not belong to student " + student.getFullName());
            }

            BigDecimal remaining = allocation.getRemainingAmount();
            if (itemDto.getAmountPaid().compareTo(remaining) > 0) {
                throw new BusinessRuleException("Payment of Rs " + itemDto.getAmountPaid() + " exceeds remaining balance of Rs " + remaining + " for " + allocation.getFeeStructure().getFeeHead().getName());
            }

            // Update allocation paid amount & status
            BigDecimal newPaid = allocation.getPaidAmount().add(itemDto.getAmountPaid());
            allocation.setPaidAmount(newPaid);

            if (newPaid.compareTo(allocation.getNetAmount()) >= 0) {
                allocation.setStatus(FeeAllocationStatus.PAID);
            } else {
                allocation.setStatus(FeeAllocationStatus.PARTIAL);
            }

            allocationRepository.save(allocation);

            FeePaymentItem paymentItem = FeePaymentItem.builder()
                    .payment(savedPayment)
                    .studentFeeAllocation(allocation)
                    .amountPaid(itemDto.getAmountPaid())
                    .build();

            paymentItems.add(paymentItemRepository.save(paymentItem));
        }

        savedPayment.setItems(paymentItems);

        auditLogService.logEvent(null, "CREATE", "FEE_PAYMENT", savedPayment.getId().toString(), "SUCCESS",
                "Collected Rs " + req.getTotalAmount() + " for student " + student.getFullName() + " (Receipt: " + receiptNumber + ")", "127.0.0.1");

        return FeeReceiptDto.fromEntity(savedPayment);
    }

    @Transactional(readOnly = true)
    public FeeReceiptDto getReceiptByNumber(String receiptNumber) {
        FeePayment fp = paymentRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Fee receipt not found: " + receiptNumber));
        return FeeReceiptDto.fromEntity(fp);
    }

    @Transactional(readOnly = true)
    public List<FeeReceiptDto> getRecentPayments() {
        return paymentRepository.findTop50ByOrderByPaymentDateDesc().stream()
                .map(FeeReceiptDto::fromEntity)
                .collect(Collectors.toList());
    }

    // --- DEFAULTERS & OVERVIEW REPORTS ---
    @Transactional(readOnly = true)
    public List<DefaulterReportDto> getDefaultersReport() {
        LocalDate today = LocalDate.now();
        List<StudentFeeAllocation> overdueList = allocationRepository.findDefaulterAllocations(today);

        // Group by student
        Map<Student, List<StudentFeeAllocation>> studentMap = overdueList.stream()
                .collect(Collectors.groupingBy(StudentFeeAllocation::getStudent));

        List<DefaulterReportDto> report = new ArrayList<>();

        for (Map.Entry<Student, List<StudentFeeAllocation>> entry : studentMap.entrySet()) {
            Student student = entry.getKey();
            List<StudentFeeAllocation> dues = entry.getValue();

            BigDecimal totalOverdue = dues.stream()
                    .map(StudentFeeAllocation::getRemainingAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            LocalDate earliestDue = dues.stream()
                    .map(StudentFeeAllocation::getDueDate)
                    .min(LocalDate::compareTo)
                    .orElse(today);

            long daysOverdue = ChronoUnit.DAYS.between(earliestDue, today);

            // Primary guardian contact
            String parentName = "Guardian";
            String parentPhone = student.getEmergencyContactPhone() != null ? student.getEmergencyContactPhone() : "";
            if (!student.getStudentParents().isEmpty()) {
                Parent p = student.getStudentParents().get(0).getParent();
                parentName = p.getFullName();
                parentPhone = p.getPhone();
            }

            report.add(DefaulterReportDto.builder()
                    .studentId(student.getId())
                    .studentName(student.getFullName())
                    .admissionNumber(student.getAdmissionNumber())
                    .className(student.getSchoolClass() != null ? student.getSchoolClass().getName() : "")
                    .sectionName(student.getSection() != null ? student.getSection().getName() : "")
                    .parentName(parentName)
                    .parentPhone(parentPhone)
                    .totalOverdueAmount(totalOverdue)
                    .overdueInstallmentsCount(dues.size())
                    .earliestDueDate(earliestDue)
                    .daysOverdue(Math.max(0, daysOverdue))
                    .build());
        }

        // Sort by highest overdue amount
        report.sort((a, b) -> b.getTotalOverdueAmount().compareTo(a.getTotalOverdueAmount()));
        return report;
    }

    @Transactional(readOnly = true)
    public FinanceOverviewDto getFinanceOverview(Long academicYearId) {
        Long yearId = academicYearId;
        if (yearId == null) {
            yearId = academicYearRepository.findByIsCurrentTrue()
                    .map(AcademicYear::getId)
                    .orElse(1L);
        }

        BigDecimal billed = allocationRepository.sumTotalBilled(yearId);
        BigDecimal collected = allocationRepository.sumTotalCollected(yearId);
        BigDecimal outstanding = billed.subtract(collected);
        long defaulters = allocationRepository.countDefaulters(yearId, LocalDate.now());

        double percentage = (billed.compareTo(BigDecimal.ZERO) > 0)
                ? collected.divide(billed, 4, RoundingMode.HALF_UP).doubleValue() * 100.0
                : 0.0;

        return FinanceOverviewDto.builder()
                .totalBilled(billed)
                .totalCollected(collected)
                .totalOutstanding(outstanding)
                .totalDefaulters(defaulters)
                .collectionPercentage(Math.round(percentage * 10.0) / 10.0)
                .build();
    }
}
