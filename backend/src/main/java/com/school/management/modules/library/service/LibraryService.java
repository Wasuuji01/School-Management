package com.school.management.modules.library.service;

import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.modules.library.domain.*;
import com.school.management.modules.library.dto.*;
import com.school.management.modules.library.repository.BookCategoryRepository;
import com.school.management.modules.library.repository.BookCopyRepository;
import com.school.management.modules.library.repository.BookLoanRepository;
import com.school.management.modules.library.repository.BookRepository;
import com.school.management.modules.staff.domain.Staff;
import com.school.management.modules.staff.repository.StaffRepository;
import com.school.management.modules.student.domain.Student;
import com.school.management.modules.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LibraryService {

    private final BookCategoryRepository categoryRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository copyRepository;
    private final BookLoanRepository loanRepository;
    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;
    private final UserRepository userRepository;

    // Daily fine rate in INR (₹5 per day overdue)
    private static final BigDecimal DAILY_FINE_RATE = new BigDecimal("5.00");

    @Transactional(readOnly = true)
    public List<BookCategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> BookCategoryDto.builder()
                        .id(c.getId())
                        .code(c.getCode())
                        .name(c.getName())
                        .description(c.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookDto> searchBooks(String query, Long categoryId) {
        String trimmedQuery = (query != null && !query.trim().isEmpty()) ? query.trim() : null;
        return bookRepository.searchBooks(trimmedQuery, categoryId).stream()
                .map(this::mapToBookDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BookDto getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", "id", id));
        return mapToBookDto(book);
    }

    @Transactional
    public BookDto createBook(CreateBookDto dto) {
        BookCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("BookCategory", "id", dto.getCategoryId()));

        int initialCopies = (dto.getInitialCopies() != null && dto.getInitialCopies() > 0) ? dto.getInitialCopies() : 0;

        Book book = Book.builder()
                .isbn(dto.getIsbn())
                .title(dto.getTitle())
                .author(dto.getAuthor())
                .publisher(dto.getPublisher())
                .edition(dto.getEdition())
                .publicationYear(dto.getPublicationYear())
                .category(category)
                .shelfLocation(dto.getShelfLocation())
                .totalCopies(initialCopies)
                .availableCopies(initialCopies)
                .description(dto.getDescription())
                .build();

        Book savedBook = bookRepository.save(book);

        // Generate initial copies if requested
        if (initialCopies > 0) {
            int year = LocalDate.now().getYear();
            List<BookCopy> copies = new ArrayList<>();
            for (int i = 1; i <= initialCopies; i++) {
                String accNum = String.format("ACC-%d-%03d-%02d", year, savedBook.getId(), i);
                BookCopy copy = BookCopy.builder()
                        .book(savedBook)
                        .accessionNumber(accNum)
                        .condition(BookCondition.GOOD)
                        .status(BookCopyStatus.AVAILABLE)
                        .purchaseDate(LocalDate.now())
                        .price(dto.getCopyPrice() != null ? dto.getCopyPrice() : BigDecimal.ZERO)
                        .build();
                copies.add(copy);
            }
            copyRepository.saveAll(copies);
        }

        return mapToBookDto(savedBook);
    }

    @Transactional(readOnly = true)
    public List<BookCopyDto> getCopiesByBookId(Long bookId) {
        return copyRepository.findByBookId(bookId).stream()
                .map(this::mapToCopyDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookCopyDto addCopy(Long bookId, AddBookCopyDto dto) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book", "id", bookId));

        if (copyRepository.existsByAccessionNumber(dto.getAccessionNumber())) {
            throw new IllegalArgumentException("Accession number already exists: " + dto.getAccessionNumber());
        }

        BookCopy copy = BookCopy.builder()
                .book(book)
                .accessionNumber(dto.getAccessionNumber())
                .condition(dto.getCondition() != null ? dto.getCondition() : BookCondition.GOOD)
                .status(BookCopyStatus.AVAILABLE)
                .purchaseDate(dto.getPurchaseDate() != null ? dto.getPurchaseDate() : LocalDate.now())
                .price(dto.getPrice() != null ? dto.getPrice() : BigDecimal.ZERO)
                .build();

        BookCopy saved = copyRepository.save(copy);

        book.setTotalCopies(book.getTotalCopies() + 1);
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        return mapToCopyDto(saved);
    }

    @Transactional
    public BookLoanDto issueBook(IssueBookDto dto, String username) {
        BookCopy copy = copyRepository.findById(dto.getBookCopyId())
                .orElseThrow(() -> new ResourceNotFoundException("BookCopy", "id", dto.getBookCopyId()));

        if (copy.getStatus() != BookCopyStatus.AVAILABLE) {
            throw new IllegalStateException("Book copy " + copy.getAccessionNumber() + " is currently " + copy.getStatus());
        }

        Student student = null;
        Staff staff = null;

        if (dto.getBorrowerType() == BorrowerType.STUDENT) {
            if (dto.getStudentId() == null) {
                throw new IllegalArgumentException("Student ID is required for student loan");
            }
            student = studentRepository.findById(dto.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));
        } else {
            if (dto.getStaffId() == null) {
                throw new IllegalArgumentException("Staff ID is required for staff loan");
            }
            staff = staffRepository.findById(dto.getStaffId())
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", "id", dto.getStaffId()));
        }

        User issuer = userRepository.findByUsername(username)
                .orElseGet(() -> userRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("User", "username", username)));

        LocalDate issueDate = dto.getIssueDate() != null ? dto.getIssueDate() : LocalDate.now();
        LocalDate dueDate = dto.getDueDate();
        if (dueDate == null) {
            // Default: 14 days for students, 30 days for staff
            int loanDays = (dto.getBorrowerType() == BorrowerType.STUDENT) ? 14 : 30;
            dueDate = issueDate.plusDays(loanDays);
        }

        BookLoan loan = BookLoan.builder()
                .bookCopy(copy)
                .student(student)
                .staff(staff)
                .borrowerType(dto.getBorrowerType())
                .issueDate(issueDate)
                .dueDate(dueDate)
                .status(LoanStatus.ISSUED)
                .fineAmount(BigDecimal.ZERO)
                .finePaid(false)
                .remarks(dto.getRemarks())
                .issuedBy(issuer)
                .build();

        BookLoan savedLoan = loanRepository.save(loan);

        // Update copy status
        copy.setStatus(BookCopyStatus.ISSUED);
        copyRepository.save(copy);

        // Update book available copies
        Book book = copy.getBook();
        book.setAvailableCopies(Math.max(0, book.getAvailableCopies() - 1));
        bookRepository.save(book);

        log.info("Book copy {} issued to {} by {}", copy.getAccessionNumber(),
                student != null ? student.getFirstName() : staff.getFirstName(), issuer.getUsername());

        return mapToLoanDto(savedLoan);
    }

    @Transactional
    public BookLoanDto returnBook(Long loanId, ReturnBookDto dto) {
        BookLoan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("BookLoan", "id", loanId));

        if (loan.getStatus() == LoanStatus.RETURNED) {
            throw new IllegalStateException("Book loan is already returned");
        }

        LocalDate returnDate = (dto != null && dto.getReturnDate() != null) ? dto.getReturnDate() : LocalDate.now();
        loan.setReturnDate(returnDate);

        // Calculate fine if overdue
        BigDecimal fine = BigDecimal.ZERO;
        if (returnDate.isAfter(loan.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(loan.getDueDate(), returnDate);
            fine = DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue));
        }

        if (dto != null && dto.getFineAmount() != null) {
            fine = dto.getFineAmount();
        }

        loan.setFineAmount(fine);
        loan.setFinePaid(dto != null && Boolean.TRUE.equals(dto.getFinePaid()));
        loan.setStatus(LoanStatus.RETURNED);

        if (dto != null && dto.getRemarks() != null) {
            loan.setRemarks(dto.getRemarks());
        }

        // Return copy
        BookCopy copy = loan.getBookCopy();
        if (dto != null && dto.getBookCondition() != null) {
            copy.setCondition(dto.getBookCondition());
        }
        copy.setStatus(BookCopyStatus.AVAILABLE);
        copyRepository.save(copy);

        // Increment available count
        Book book = copy.getBook();
        book.setAvailableCopies(Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1));
        bookRepository.save(book);

        BookLoan saved = loanRepository.save(loan);
        return mapToLoanDto(saved);
    }

    @Transactional(readOnly = true)
    public List<BookLoanDto> getActiveLoans() {
        return loanRepository.findByStatus(LoanStatus.ISSUED).stream()
                .map(this::mapToLoanDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookLoanDto> getOverdueLoans() {
        LocalDate today = LocalDate.now();
        return loanRepository.findOverdueLoans(today).stream()
                .map(l -> {
                    BookLoanDto dto = mapToLoanDto(l);
                    long daysOverdue = ChronoUnit.DAYS.between(l.getDueDate(), today);
                    dto.setFineAmount(DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue)));
                    dto.setStatus(LoanStatus.OVERDUE);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookLoanDto> getStudentLoans(Long studentId) {
        return loanRepository.findByStudentId(studentId).stream()
                .map(this::mapToLoanDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookLoanDto payFine(Long loanId) {
        BookLoan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("BookLoan", "id", loanId));
        loan.setFinePaid(true);
        return mapToLoanDto(loanRepository.save(loan));
    }

    @Transactional(readOnly = true)
    public LibraryStatsDto getLibraryStats() {
        long totalBooks = bookRepository.count();
        long totalCopies = bookRepository.countTotalCopies();
        long availableCopies = bookRepository.countAvailableCopies();
        long issuedCopies = copyRepository.countByStatus(BookCopyStatus.ISSUED);
        long overdueLoans = loanRepository.findOverdueLoans(LocalDate.now()).size();
        BigDecimal totalFinesCollected = loanRepository.sumTotalFinesCollected();

        return LibraryStatsDto.builder()
                .totalBooks(totalBooks)
                .totalCopies(totalCopies)
                .availableCopies(availableCopies)
                .issuedCopies(issuedCopies)
                .overdueLoans(overdueLoans)
                .totalFinesCollected(totalFinesCollected != null ? totalFinesCollected : BigDecimal.ZERO)
                .build();
    }

    private BookDto mapToBookDto(Book b) {
        return BookDto.builder()
                .id(b.getId())
                .isbn(b.getIsbn())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .edition(b.getEdition())
                .publicationYear(b.getPublicationYear())
                .categoryId(b.getCategory() != null ? b.getCategory().getId() : null)
                .categoryName(b.getCategory() != null ? b.getCategory().getName() : null)
                .categoryCode(b.getCategory() != null ? b.getCategory().getCode() : null)
                .shelfLocation(b.getShelfLocation())
                .totalCopies(b.getTotalCopies())
                .availableCopies(b.getAvailableCopies())
                .description(b.getDescription())
                .createdAt(b.getCreatedAt())
                .build();
    }

    private BookCopyDto mapToCopyDto(BookCopy c) {
        return BookCopyDto.builder()
                .id(c.getId())
                .bookId(c.getBook() != null ? c.getBook().getId() : null)
                .bookTitle(c.getBook() != null ? c.getBook().getTitle() : null)
                .bookAuthor(c.getBook() != null ? c.getBook().getAuthor() : null)
                .accessionNumber(c.getAccessionNumber())
                .condition(c.getCondition())
                .status(c.getStatus())
                .purchaseDate(c.getPurchaseDate())
                .price(c.getPrice())
                .build();
    }

    private BookLoanDto mapToLoanDto(BookLoan l) {
        String studentName = null;
        String admissionNumber = null;
        if (l.getStudent() != null) {
            studentName = l.getStudent().getFirstName() + (l.getStudent().getLastName() != null ? " " + l.getStudent().getLastName() : "");
            admissionNumber = l.getStudent().getAdmissionNumber();
        }

        String staffName = null;
        if (l.getStaff() != null) {
            staffName = l.getStaff().getFirstName() + (l.getStaff().getLastName() != null ? " " + l.getStaff().getLastName() : "");
        }

        return BookLoanDto.builder()
                .id(l.getId())
                .bookCopyId(l.getBookCopy() != null ? l.getBookCopy().getId() : null)
                .accessionNumber(l.getBookCopy() != null ? l.getBookCopy().getAccessionNumber() : null)
                .bookId(l.getBookCopy() != null && l.getBookCopy().getBook() != null ? l.getBookCopy().getBook().getId() : null)
                .bookTitle(l.getBookCopy() != null && l.getBookCopy().getBook() != null ? l.getBookCopy().getBook().getTitle() : null)
                .bookAuthor(l.getBookCopy() != null && l.getBookCopy().getBook() != null ? l.getBookCopy().getBook().getAuthor() : null)
                .studentId(l.getStudent() != null ? l.getStudent().getId() : null)
                .studentName(studentName)
                .admissionNumber(admissionNumber)
                .staffId(l.getStaff() != null ? l.getStaff().getId() : null)
                .staffName(staffName)
                .borrowerType(l.getBorrowerType())
                .issueDate(l.getIssueDate())
                .dueDate(l.getDueDate())
                .returnDate(l.getReturnDate())
                .status(l.getStatus())
                .fineAmount(l.getFineAmount())
                .finePaid(l.getFinePaid())
                .remarks(l.getRemarks())
                .issuedByName(l.getIssuedBy() != null ? l.getIssuedBy().getUsername() : null)
                .build();
    }
}
