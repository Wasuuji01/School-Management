package com.school.management.modules.library;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.school.management.modules.academics.domain.AcademicYear;
import com.school.management.modules.academics.domain.SchoolClass;
import com.school.management.modules.academics.domain.Section;
import com.school.management.modules.academics.repository.AcademicYearRepository;
import com.school.management.modules.academics.repository.SchoolClassRepository;
import com.school.management.modules.academics.repository.SectionRepository;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.library.domain.*;
import com.school.management.modules.library.dto.CreateBookDto;
import com.school.management.modules.library.dto.IssueBookDto;
import com.school.management.modules.library.dto.ReturnBookDto;
import com.school.management.modules.library.repository.BookCategoryRepository;
import com.school.management.modules.library.repository.BookCopyRepository;
import com.school.management.modules.library.repository.BookLoanRepository;
import com.school.management.modules.library.repository.BookRepository;
import com.school.management.modules.student.domain.Gender;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.domain.StudentCategory;
import com.school.management.modules.student.domain.StudentStatus;
import com.school.management.modules.student.repository.StudentRepository;
import com.school.management.modules.transport.domain.*;
import com.school.management.modules.transport.dto.AllocateTransportDto;
import com.school.management.modules.transport.dto.CreateRouteStopDto;
import com.school.management.modules.transport.dto.CreateTransportRouteDto;
import com.school.management.modules.transport.dto.CreateVehicleDto;
import com.school.management.modules.transport.repository.RouteStopRepository;
import com.school.management.modules.transport.repository.StudentTransportAllocationRepository;
import com.school.management.modules.transport.repository.TransportRouteRepository;
import com.school.management.modules.transport.repository.VehicleRepository;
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
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LibraryTransportSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookCategoryRepository categoryRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BookCopyRepository copyRepository;

    @Autowired
    private BookLoanRepository loanRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private TransportRouteRepository routeRepository;

    @Autowired
    private RouteStopRepository stopRepository;

    @Autowired
    private StudentTransportAllocationRepository allocationRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SchoolClassRepository classRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private UserRepository userRepository;

    private BookCategory testCategory;
    private Book testBook;
    private BookCopy testCopy;
    private Student testStudent;
    private AcademicYear testYear;
    private Vehicle testVehicle;
    private TransportRoute testRoute;
    private RouteStop testStop;

    @BeforeEach
    void setUp() {
        // Ensure active user exists for issuer resolution
        userRepository.findByUsername("admin_user").orElseGet(() ->
                userRepository.save(User.builder()
                        .username("admin_user")
                        .passwordHash("$2a$10$abcdefghijklmnopqrstuvwxyz123456")
                        .email("admin_user_" + UUID.randomUUID().toString().substring(0, 8) + "@school.test")
                        .status(UserStatus.ACTIVE)
                        .build())
        );

        // Academic Year
        testYear = academicYearRepository.findByIsCurrentTrue().orElseGet(() ->
                academicYearRepository.findAll().stream().findFirst().orElseThrow()
        );

        // Class & Section
        SchoolClass sc = classRepository.findAll().stream().findFirst().orElseThrow();
        Section sec = sectionRepository.findAll().stream().findFirst().orElseThrow();

        // Student
        String adm = "ADM-LT-" + UUID.randomUUID().toString().substring(0, 6);
        testStudent = studentRepository.save(Student.builder()
                .admissionNumber(adm)
                .firstName("Rohan")
                .lastName("Verma")
                .dateOfBirth(LocalDate.of(2010, 5, 12))
                .gender(Gender.MALE)
                .category(StudentCategory.GENERAL)
                .admissionDate(LocalDate.now())
                .schoolClass(sc)
                .section(sec)
                .academicYear(testYear)
                .status(StudentStatus.ACTIVE)
                .penNumber("PEN" + UUID.randomUUID().toString().substring(0, 8))
                .apaarId("APAAR" + UUID.randomUUID().toString().substring(0, 8))
                .build());

        // Category
        String catCode = "CAT-" + UUID.randomUUID().toString().substring(0, 6);
        testCategory = categoryRepository.save(BookCategory.builder()
                .code(catCode)
                .name("Literature & Classics")
                .description("World classics and poetry")
                .build());

        // Book
        testBook = bookRepository.save(Book.builder()
                .isbn("ISBN-" + UUID.randomUUID().toString().substring(0, 8))
                .title("War and Peace")
                .author("Leo Tolstoy")
                .category(testCategory)
                .shelfLocation("Rack L-1")
                .totalCopies(2)
                .availableCopies(2)
                .build());

        // Book Copy
        String accNum = "ACC-TEST-" + UUID.randomUUID().toString().substring(0, 6);
        testCopy = copyRepository.save(BookCopy.builder()
                .book(testBook)
                .accessionNumber(accNum)
                .condition(BookCondition.GOOD)
                .status(BookCopyStatus.AVAILABLE)
                .price(new BigDecimal("350.00"))
                .purchaseDate(LocalDate.now())
                .build());

        // Vehicle
        String reg = "DL-01-LT-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        testVehicle = vehicleRepository.save(Vehicle.builder()
                .registrationNumber(reg)
                .model("Tata Starbus 40")
                .capacity(40)
                .driverName("Harish Kumar")
                .driverPhone("9811223344")
                .status(VehicleStatus.ACTIVE)
                .build());

        // Route
        String rCode = "RT-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        testRoute = routeRepository.save(TransportRoute.builder()
                .routeCode(rCode)
                .routeName("West Delhi Circuit")
                .vehicle(testVehicle)
                .startPoint("Janakpuri")
                .destination("School Campus")
                .monthlyFee(new BigDecimal("2200.00"))
                .active(true)
                .build());

        // Stop
        testStop = stopRepository.save(RouteStop.builder()
                .route(testRoute)
                .stopName("Tilak Nagar Metro")
                .stopOrder(1)
                .pickupTime("07:15 AM")
                .dropTime("03:15 PM")
                .distanceKm(new BigDecimal("8.5"))
                .build());
    }

    @Test
    @DisplayName("Unauthenticated request to get books should return 401")
    void unauthenticated_accessToBooks_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/library/books"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "librarian_user", roles = {"LIBRARIAN"})
    @DisplayName("Librarian can create a new book title in catalog")
    void librarian_canCreateBookTitle_shouldReturn201() throws Exception {
        CreateBookDto dto = CreateBookDto.builder()
                .isbn("ISBN-LIB-" + UUID.randomUUID().toString().substring(0, 6))
                .title("The Great Gatsby")
                .author("F. Scott Fitzgerald")
                .categoryId(testCategory.getId())
                .shelfLocation("Rack G-2")
                .initialCopies(3)
                .copyPrice(new BigDecimal("299.00"))
                .build();

        mockMvc.perform(post("/api/v1/library/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("The Great Gatsby"))
                .andExpect(jsonPath("$.data.totalCopies").value(3))
                .andExpect(jsonPath("$.data.availableCopies").value(3));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student role cannot create book title and should receive 403")
    void studentRole_cannotCreateBookTitle_shouldReturn403() throws Exception {
        CreateBookDto dto = CreateBookDto.builder()
                .title("Disallowed Book")
                .author("Author")
                .categoryId(testCategory.getId())
                .build();

        mockMvc.perform(post("/api/v1/library/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "librarian_user", roles = {"LIBRARIAN"})
    @DisplayName("Librarian can issue a book copy to student")
    void librarian_canIssueBook_shouldReturn201() throws Exception {
        IssueBookDto dto = IssueBookDto.builder()
                .bookCopyId(testCopy.getId())
                .studentId(testStudent.getId())
                .borrowerType(BorrowerType.STUDENT)
                .issueDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(14))
                .remarks("First issue")
                .build();

        mockMvc.perform(post("/api/v1/library/loans/issue")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessionNumber").value(testCopy.getAccessionNumber()))
                .andExpect(jsonPath("$.data.status").value("ISSUED"));
    }

    @Test
    @WithMockUser(username = "librarian_user", roles = {"LIBRARIAN"})
    @DisplayName("Librarian can return an issued book and update copy status")
    void librarian_canReturnBook_shouldReturn200() throws Exception {
        // Issue loan first
        User admin = userRepository.findAll().stream().findFirst().orElseThrow();
        BookLoan loan = loanRepository.save(BookLoan.builder()
                .bookCopy(testCopy)
                .student(testStudent)
                .borrowerType(BorrowerType.STUDENT)
                .issueDate(LocalDate.now().minusDays(5))
                .dueDate(LocalDate.now().plusDays(9))
                .status(LoanStatus.ISSUED)
                .issuedBy(admin)
                .build());

        testCopy.setStatus(BookCopyStatus.ISSUED);
        copyRepository.save(testCopy);

        ReturnBookDto returnDto = ReturnBookDto.builder()
                .returnDate(LocalDate.now())
                .bookCondition(BookCondition.GOOD)
                .remarks("Returned in clean condition")
                .build();

        mockMvc.perform(post("/api/v1/library/loans/" + loan.getId() + "/return")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(returnDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("RETURNED"));
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    @DisplayName("Student role cannot create transport vehicle and should receive 403")
    void studentRole_cannotCreateVehicle_shouldReturn403() throws Exception {
        CreateVehicleDto dto = CreateVehicleDto.builder()
                .registrationNumber("DL-01-XX-9999")
                .model("School Bus")
                .capacity(30)
                .driverName("Driver")
                .driverPhone("9999999999")
                .build();

        mockMvc.perform(post("/api/v1/transport/vehicles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("Admin can register a new vehicle in fleet")
    void admin_canCreateVehicle_shouldReturn201() throws Exception {
        String reg = "DL-01-NB-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        CreateVehicleDto dto = CreateVehicleDto.builder()
                .registrationNumber(reg)
                .model("Eicher Skyline 32")
                .capacity(32)
                .driverName("Karan Singh")
                .driverPhone("9811998877")
                .status(VehicleStatus.ACTIVE)
                .build();

        mockMvc.perform(post("/api/v1/transport/vehicles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.registrationNumber").value(reg));
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("Admin can allocate student to a transport route")
    void admin_canAllocateStudentToRoute_shouldReturn201() throws Exception {
        AllocateTransportDto dto = AllocateTransportDto.builder()
                .studentId(testStudent.getId())
                .routeId(testRoute.getId())
                .stopId(testStop.getId())
                .academicYearId(testYear.getId())
                .emergencyPhone("9820011223")
                .build();

        mockMvc.perform(post("/api/v1/transport/allocations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.studentName").value("Rohan Verma"))
                .andExpect(jsonPath("$.data.routeCode").value(testRoute.getRouteCode()))
                .andExpect(jsonPath("$.data.stopName").value(testStop.getStopName()));
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("Authenticated user can view route passenger manifest")
    void authenticatedUser_canGetRouteManifest_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/transport/routes/" + testRoute.getId() + "/manifest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
