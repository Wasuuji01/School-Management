package com.school.management.modules.finance;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.AcademicYearStatus;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.SchoolStage;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.finance.domain.FeeHead;
import com.school.management.modules.finance.domain.FeePeriod;
import com.school.management.modules.finance.domain.FeeStructure;
import com.school.management.modules.finance.domain.PaymentMode;
import com.school.management.modules.finance.domain.StudentFeeAllocation;
import com.school.management.modules.finance.dto.CollectFeePaymentRequestDto;
import com.school.management.modules.finance.dto.CreateFeeHeadDto;
import com.school.management.modules.finance.dto.PaymentAllocationItemDto;
import com.school.management.modules.finance.repository.FeeHeadRepository;
import com.school.management.modules.finance.repository.FeeStructureRepository;
import com.school.management.modules.finance.repository.StudentFeeAllocationRepository;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FeeFinanceSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SchoolClassRepository classRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private FeeHeadRepository feeHeadRepository;

    @Autowired
    private FeeStructureRepository feeStructureRepository;

    @Autowired
    private StudentFeeAllocationRepository allocationRepository;

    private Long testStudentId;
    private Long testAllocationId;

    @BeforeEach
    void setupTestData() {
        AcademicYear year = academicYearRepository.findByIsCurrentTrue()
                .orElseGet(() -> academicYearRepository.save(AcademicYear.builder()
                        .name("2026-2027")
                        .startDate(LocalDate.of(2026, 4, 1))
                        .endDate(LocalDate.of(2027, 3, 31))
                        .isCurrent(true)
                        .status(AcademicYearStatus.ACTIVE)
                        .createdBy("test")
                        .build()));

        String unique = UUID.randomUUID().toString().substring(0, 4);

        SchoolClass sc = classRepository.save(SchoolClass.builder()
                .name("Finance Class " + unique)
                .numericGrade(6)
                .stage(SchoolStage.MIDDLE)
                .displayOrder(6)
                .createdBy("test")
                .build());

        Section sec = sectionRepository.save(Section.builder()
                .name("A")
                .maxCapacity(30)
                .schoolClass(sc)
                .createdBy("test")
                .build());

        Student st = studentRepository.save(Student.builder()
                .admissionNumber("FIN-ADM-" + unique)
                .firstName("Finance")
                .lastName("Student")
                .dateOfBirth(LocalDate.of(2014, 3, 15))
                .gender(Gender.FEMALE)
                .category(StudentCategory.GENERAL)
                .schoolClass(sc)
                .section(sec)
                .academicYear(year)
                .admissionDate(LocalDate.now())
                .status(StudentStatus.ACTIVE)
                .createdBy("test")
                .build());
        testStudentId = st.getId();

        FeeHead head = feeHeadRepository.save(FeeHead.builder()
                .name("Tuition Test " + unique)
                .code("TUI-" + unique)
                .feePeriod(FeePeriod.MONTHLY)
                .refundable(false)
                .build());

        FeeStructure struct = feeStructureRepository.save(FeeStructure.builder()
                .academicYear(year)
                .schoolClass(sc)
                .feeHead(head)
                .amount(new BigDecimal("3500.00"))
                .dueDate(LocalDate.now().plusDays(15))
                .build());

        StudentFeeAllocation alloc = allocationRepository.save(StudentFeeAllocation.builder()
                .student(st)
                .feeStructure(struct)
                .academicYear(year)
                .originalAmount(new BigDecimal("3500.00"))
                .discountAmount(BigDecimal.ZERO)
                .netAmount(new BigDecimal("3500.00"))
                .paidAmount(BigDecimal.ZERO)
                .dueDate(LocalDate.now().plusDays(15))
                .build());
        testAllocationId = alloc.getId();
    }

    @Test
    @DisplayName("Unauthenticated request to fee heads should return 401")
    void unauthenticatedFeeRequest_ShouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/finance/heads"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    @DisplayName("Teacher can read fee heads list and receives 200")
    void teacherCanReadFeeHeads_ShouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/finance/heads"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    @DisplayName("Teacher cannot collect fee payment and receives 403")
    void teacherCannotCollectFeePayment_ShouldReturn403() throws Exception {
        CollectFeePaymentRequestDto req = CollectFeePaymentRequestDto.builder()
                .studentId(testStudentId)
                .totalAmount(new BigDecimal("3500.00"))
                .paymentMode(PaymentMode.CASH)
                .items(List.of(
                        PaymentAllocationItemDto.builder()
                                .allocationId(testAllocationId)
                                .amountPaid(new BigDecimal("3500.00"))
                                .build()
                ))
                .build();

        mockMvc.perform(post("/api/v1/finance/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    @DisplayName("Admin can create fee head and duplicate code returns 409")
    void adminCanCreateFeeHead_DuplicateReturns409() throws Exception {
        String code = "HD-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        CreateFeeHeadDto dto = CreateFeeHeadDto.builder()
                .name("Computer Lab Fee")
                .code(code)
                .feePeriod(FeePeriod.ANNUAL)
                .refundable(false)
                .build();

        mockMvc.perform(post("/api/v1/finance/heads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.code").value(code));

        // Duplicate code
        mockMvc.perform(post("/api/v1/finance/heads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isConflict());
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    @DisplayName("Admin can collect fee payment and receive valid receipt")
    void adminCanCollectPayment_ShouldReturn201WithReceipt() throws Exception {
        CollectFeePaymentRequestDto req = CollectFeePaymentRequestDto.builder()
                .studentId(testStudentId)
                .totalAmount(new BigDecimal("3500.00"))
                .paymentMode(PaymentMode.UPI)
                .transactionReference("UPI-TEST-12345")
                .remarks("November Tuition Fee")
                .items(List.of(
                        PaymentAllocationItemDto.builder()
                                .allocationId(testAllocationId)
                                .amountPaid(new BigDecimal("3500.00"))
                                .build()
                ))
                .build();

        mockMvc.perform(post("/api/v1/finance/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.receiptNumber").exists())
                .andExpect(jsonPath("$.data.totalAmountPaid").value(3500.0));
    }
}
