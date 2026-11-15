# SCHOOL MANAGEMENT SYSTEM — MASTER PRD

**Document:** PRD.md  
**Version:** 2.1 — Consolidated Master Specification + Final Technology Stack  
**Status:** Requirements and technical baseline — pending school stakeholder approval  
**Scope:** Complete product, UX, architecture, database, API, security, implementation, setup, integration, testing and operations specification  
**School model:** Single school, CBSE, Nursery to Class XII, single shift  
**Scale:** 2,000+ students  
**Users:** Admin, Principal, Teachers, Accountant, Receptionist, Librarian, Parents and Students  
**Frontend:** Angular  
**Backend:** Java + Spring Boot  
**Database:** MySQL  

> **Single source of truth:** This document consolidates the previously drafted PRD and DESIGN specifications and includes the technical and operational sections needed to plan the complete project. No separate specification documents are required unless explicitly requested later. Coding must not begin until unresolved school policies and technical decisions are reviewed and approved.

---

# DOCUMENT CONTROL

## Confirmed project decisions

| Decision | Confirmed value |
|---|---|
| Project purpose | Real school implementation |
| School model | Single school |
| Board | CBSE |
| Classes | Nursery to Class XII |
| Shift | Single shift |
| Student capacity | 2,000+ |
| User portals | Admin, teachers, students and parents; additional staff roles |
| Frontend | Angular |
| Backend | Java + Spring Boot |
| Database | MySQL |
| Architecture | Modular monolith |
| API | REST |
| Persistence | Spring Data JPA / Hibernate |
| Build | Maven |
| Database migrations | Flyway |

## Contents

1. Product requirements
2. Roles and permissions
3. Functional modules and workflows
4. Non-functional requirements
5. UX/UI and navigation design
6. Screen inventory and responsive behavior
7. Solution architecture
8. Database design baseline
9. API design baseline
10. Authentication, security and privacy
11. Repository and development guardrails
12. Implementation sequence
13. Local setup and environments
14. Integrations
15. Testing and quality assurance
16. Debugging and incident handling
17. Release acceptance
18. Open decisions and change control
19. Final technology stack and implementation architecture

---

# School Management System (SMS) — Product Requirements Document

**Document:** PRD.md  
**Version:** 1.0  
**Status:** Initial requirements baseline — pending stakeholder validation  
**Product type:** Single-school web-based School ERP  
**Target institution:** CBSE school in India  
**Primary users:** School Admin, Principal, Teachers, Accountant, Receptionist, Librarian, Parents and Students  
**Frontend:** Angular  
**Backend:** Java + Spring Boot  
**Database:** MySQL  

---

## 1. Product vision

Build a secure, reliable, responsive School Management System for one CBSE school in India. The system will centralize academic administration, student lifecycle management, staff operations, attendance, fees, examinations, parent/student communication and operational reporting.

The application must support real daily school workflows. It must not be limited to demonstration CRUD screens. Critical operations must have validation, authorization, auditability, clear status transitions and recoverable error handling.

### 1.1 Goals

1. Maintain a reliable digital record for students, guardians, teachers and staff.
2. Manage the academic year, classes, sections, subjects and student enrollments.
3. Record and review student and staff attendance.
4. Manage fee structures, invoices/demand records, collections, concessions, dues and receipts.
5. Manage examinations, marks, grading and report cards in line with school-configured CBSE policies.
6. Give teachers, students and parents role-appropriate access to information.
7. Provide useful dashboards, exports and operational reports.
8. Protect student and financial information through backend-enforced access controls.
9. Provide a maintainable codebase with automated tests, migrations, backups and deployment documentation.

### 1.2 Non-goals for initial release

- Multi-school SaaS / tenant management.
- Native Android or iOS applications.
- Online learning / live video classroom platform.
- Full accounting / ERP replacement or statutory accounting.
- Biometric hardware integration.
- GPS fleet tracking.
- Automated government-board submission or direct CBSE integration.
- AI-based student grading, predictive analytics or automated disciplinary decisions.
- Payroll bank transfers.
- Payment gateway integration until a provider, merchant account and reconciliation process are approved.

These can be considered in later releases after operational requirements are validated.

---

## 2. Product assumptions and decisions

| Area | Initial decision |
|---|---|
| School model | One school / one institution |
| Education board | CBSE |
| Country and locale | India; timezone Asia/Kolkata |
| Currency | INR (₹) |
| Date display | DD-MM-YYYY for user-facing screens; store date/time in standard database types |
| Academic structure | Configurable academic sessions, classes, sections and subjects |
| Access channels | Responsive Angular web application |
| Backend | Java Spring Boot REST API |
| Database | MySQL |
| Authentication | Username/email/phone identifier plus password; secure session/token strategy to be finalized in AUTH_SECURITY.md |
| Authorization | Role- and permission-based; enforced by backend |
| File storage | Private storage abstraction; provider to be selected in INTEGRATIONS.md |
| Deployment | Production hosting target to be selected before release |
| Language | English initially; Hindi support can be added if confirmed |
| School identity | School name, logo, address, contact details and configurable branding |

**Important:** CBSE does not mean every school follows an identical internal grading, assessment or fee policy. The school administrator must be able to configure applicable classes, subjects, assessment components, grade scales, passing criteria and report-card layouts. The software must not hard-code unverified CBSE rules.

---

## 3. Stakeholders and user roles

### 3.1 Roles

1. **School Admin**
   - Configures school profile, academic sessions, classes, sections, subjects, users and permissions.
   - Manages operational modules and approves sensitive actions according to assigned permissions.
2. **Principal**
   - Reviews academic operations, attendance summaries, examinations, results and school-level reports.
   - Approves selected academic actions where configured.
3. **Teacher**
   - Views assigned classes/sections/subjects.
   - Records attendance, homework, marks and relevant student observations.
   - Cannot access unrelated classes or financial data unless separately authorized.
4. **Accountant**
   - Manages fee heads, student fee assignments, collections, receipts, concessions and dues.
   - Cannot alter academic records unless separately authorized.
5. **Receptionist / Admission Staff**
   - Manages enquiries and admission workflows.
   - Access to student records is limited to assigned operational needs.
6. **Librarian**
   - Manages book catalogue, copies, issue/return and overdue records.
7. **Parent / Guardian**
   - Can access only linked child/children records explicitly associated with that guardian account.
   - Views attendance, fee status/receipts, homework, timetable, notices and published results.
8. **Student**
   - Views only their own permitted profile, timetable, attendance, homework, notices and published results.

### 3.2 Authorization principles

- A user may have one or more roles, but permissions must be explicit.
- Backend APIs must authorize every protected operation.
- Angular route guards and hidden menu items are usability controls only, not security boundaries.
- Parent-child relationships must be verified server-side for every child-specific request.
- Teachers must be scoped to their assigned classes, sections and subjects.
- Financial permissions must be separate from academic permissions.
- High-impact actions (fee concession, payment reversal, result publication, user deactivation) must be permission-gated and audited.
- Default access is deny; grant only what is required.

---

## 4. Functional scope and requirements

Priority definitions:
- **P0:** Required for the first usable production release.
- **P1:** Important; may follow the initial operational release.
- **P2:** Later enhancement.

### 4.1 Authentication and user administration — P0

- Login and logout.
- Password hashing using a modern adaptive password hash.
- Account activation/deactivation and password reset workflow.
- Role and permission administration.
- User-to-staff/student/guardian profile association.
- Login failure throttling and security event logging.
- Admin-created accounts; self-registration disabled by default.
- User status: invited/pending, active, suspended or deactivated.
- Session/token expiry and revocation strategy.
- No password, token or secret may be written to application logs.

**Acceptance criteria**
- Unauthenticated users cannot access protected APIs.
- A deactivated user cannot continue to access protected operations after the configured revocation/expiry behavior.
- Users cannot grant themselves roles or permissions.
- Every role/permission change is audited.

### 4.2 School configuration and academic setup — P0

- School profile and contact details.
- Academic session creation, start/end dates and active-session selection.
- Class/grade creation and ordering.
- Sections within classes.
- Subject catalogue and class-subject mapping.
- Teacher-subject and teacher-class assignments.
- Configurable school working days, holidays and attendance periods.
- Configurable grading and assessment policies.

**Acceptance criteria**
- Academic records are associated with the correct academic session.
- The system prevents overlapping or invalid session dates according to configured rules.
- A class-section combination is unique within an academic session where applicable.

### 4.3 Admission and student management — P0

- Admission enquiry and application capture.
- Admission review and approval.
- Unique admission number / student identifier.
- Student personal details and contact information.
- Guardian records and multiple guardian relationships where required.
- Address, emergency contact and authorized pickup details where required.
- Previous-school details and admission documents.
- Student photo and document upload through private file storage.
- Student lifecycle: enquiry, applied, admitted, active, transferred, withdrawn, graduated.
- Student enrollment into academic session, class and section.
- Student promotion / transfer workflow with history.
- Search, filters, pagination and export with permission checks.

**Acceptance criteria**
- Student identifiers are unique.
- A student cannot be enrolled twice in the same class/section/session combination.
- Parent accounts can be linked only through an authorized workflow.
- Uploaded documents are not publicly accessible by guessing a URL.
- Student status changes preserve history and record actor/time.

### 4.4 Teacher and staff management — P0

- Staff profile, employee identifier and contact details.
- Department/designation and joining date.
- Employment status.
- Teacher subject/class assignments.
- Staff document records.
- Role association and account activation.
- Staff directory and filters.

**Acceptance criteria**
- Employee identifiers are unique.
- Teachers can access only assigned academic groups unless given additional permission.
- Staff profile deactivation does not silently delete historical attendance or academic records.

### 4.5 Attendance — P0

- Daily student attendance by class/section.
- Attendance values configurable from a controlled set, initially Present, Absent, Late and Leave.
- Attendance marking by authorized teacher/staff.
- Edit/correction workflow with reason and audit record.
- Attendance lock/close option for a configured period.
- Student attendance history and summary.
- Staff attendance capture and summary.
- Holiday/non-working day handling.
- Parent visibility after attendance is finalized/published.

**Acceptance criteria**
- One attendance record per student per applicable date/session/attendance period.
- Duplicate submissions are safely handled.
- Teachers cannot mark attendance for unassigned classes.
- Corrections record old value, new value, reason, actor and timestamp.
- Attendance percentages use a documented denominator and exclude configured non-working days.

### 4.6 Fees and collections — P0

- Fee heads (tuition, admission, transport, examination and other school-defined heads).
- Fee plans/structures by class, session and applicable student category.
- Student-specific fee assignment.
- Installment schedule and due dates.
- Concession/discount with reason and approval permission.
- Fee demand/dues view.
- Payment collection with payment mode, amount, date, reference and collector.
- Partial and multiple payments where permitted.
- Receipt generation with unique receipt number.
- Reprint/download receipt.
- Outstanding balance and collection reports.
- Payment correction/reversal workflow; no silent deletion of financial transactions.
- Refund recording with reason and approval.
- Daily collection summary and date-range reports.

**Acceptance criteria**
- Amounts use decimal types with fixed precision; never floating-point arithmetic.
- Payment amount must be positive and cannot exceed the permitted outstanding amount unless an approved advance/overpayment policy exists.
- Duplicate payment submissions are prevented using idempotency or equivalent safeguards.
- A posted payment is not physically deleted; corrections use audited reversal/refund entries.
- Fee balances are derived/reconciled from financial transactions and assignments.
- Only authorized finance roles can collect, reverse, discount or refund fees.
- Receipts include school identity, student, receipt number, date, amount, payment mode and relevant fee details.

**Scope note:** Online payment gateway support is not assumed for P0. Manual/cash/bank/UPI reference recording may be supported. Gateway integration requires separate provider and reconciliation decisions.

### 4.7 Examinations and results — P0

- Examination categories and examination schedules.
- Exam-to-class/section/subject mapping.
- Maximum marks, pass criteria and assessment components.
- Marks entry by authorized teachers.
- Draft, reviewed and published result states.
- Result calculation using school-configured rules.
- Grade scale configuration.
- Student report card generation.
- Parent/student access only after publication.
- Result correction workflow with reason and audit history.

**Acceptance criteria**
- Marks cannot exceed configured maximum marks or violate configured validation rules.
- Teachers can enter marks only for assigned subjects/classes.
- Published results cannot be silently edited.
- Re-publication or correction requires permission and creates an audit trail.
- Calculations are deterministic and covered by automated tests.
- CBSE-specific report formats and assessment rules must be validated with the school before configuration.

### 4.8 Timetable — P1

- Period definitions and school-day schedule.
- Class/section timetable.
- Teacher timetable.
- Subject and room allocation.
- Conflict detection for teacher, class and room.
- Timetable publication and revision history.

### 4.9 Homework and assignments — P1

- Teacher creates homework for assigned class/subject.
- Description, attachment and due date.
- Student/parent view.
- Submission status and optional file submission.
- Teacher review/feedback where required.
- Late submission handling.

### 4.10 Notices and communication — P1

- Admin/principal creates notices.
- Target audience by role, class, section or selected users.
- Publish/unpublish and expiry date.
- In-app notification list.
- Read/unread status where appropriate.
- Email/SMS/WhatsApp integrations are optional and provider-dependent.
- Sensitive personal information must not be included in broad notices.

### 4.11 Library — P2

- Book catalogue, authors, categories and identifiers.
- Copy/inventory tracking.
- Issue, return, renewal and overdue tracking.
- Fine configuration if required.
- Search and inventory reports.

### 4.12 Transport — P2

- Vehicle, route, stop and driver records.
- Student transport allocation.
- Route-wise student lists.
- Transport fee linkage where required.
- No live GPS tracking in the initial scope.

### 4.13 Payroll — P2

- Staff salary structure and salary-period records.
- Allowance/deduction configuration.
- Payslip generation.
- Payroll reports.
- No direct bank disbursement in initial scope.
- Access restricted to explicitly authorized finance/HR roles.

### 4.14 Dashboards and reports — P0/P1

P0:
- Student count and active enrollment summary.
- Staff count.
- Today's attendance summary.
- Fee collection and outstanding summary for authorized finance roles.
- Pending admissions and operational tasks.

P1:
- Attendance trends.
- Class-wise student strength.
- Fee collection trends and dues aging.
- Examination performance summaries.
- Export to PDF/Excel/CSV subject to permission and data-minimization rules.

---

## 5. Key end-to-end workflows

### 5.1 Admission workflow

1. Receptionist creates an enquiry/application.
2. Authorized staff reviews required information and documents.
3. Admin approves or rejects the application.
4. On approval, the system assigns a unique admission number.
5. Student and guardian profiles are created/linked.
6. Student is enrolled into an academic session, class and section.
7. Applicable fee plan is assigned.
8. Parent/student portal access is provisioned through a controlled process.

### 5.2 Attendance workflow

1. Teacher opens an assigned class/section and date.
2. System loads eligible enrolled students.
3. Teacher marks attendance.
4. Server validates assignment, date, enrollment and duplicate constraints.
5. Teacher submits attendance.
6. Authorized staff can correct records through a reasoned workflow.
7. Finalized attendance becomes visible to permitted parents/students.

### 5.3 Fee collection workflow

1. Accountant opens a student's fee ledger.
2. System displays assigned charges, concessions, payments and balance.
3. Accountant records a payment with amount, mode and reference.
4. Server validates balance, permissions and duplicate request protection.
5. A financial transaction is committed atomically.
6. A unique receipt is generated.
7. Parent can view/download the receipt if the record is linked to their child.
8. Reversal/refund follows a separate approval and audit workflow.

### 5.4 Examination workflow

1. Admin configures exam, subjects, maximum marks and grading policy.
2. Teachers enter marks for assigned subjects.
3. Results remain in draft/review state.
4. Authorized reviewer verifies the result.
5. Authorized user publishes results.
6. Parent/student can view the published report card.
7. Any correction requires a reason, permission and audit record.

---

## 6. Core data model — logical entities

The final normalized schema and relationships will be specified in DATABASE.md after architecture approval.

### Identity and access
- User
- Role
- Permission
- UserRole
- RolePermission
- PasswordReset / CredentialRecoveryToken
- AuditEvent

### School and academics
- SchoolProfile
- AcademicSession
- Class
- Section
- Subject
- ClassSubject
- TeacherAssignment
- TimetablePeriod

### Student and staff
- Student
- Guardian
- StudentGuardian
- StudentEnrollment
- StudentDocument
- Staff
- TeacherProfile
- StaffDocument

### Operations
- StudentAttendance
- StaffAttendance
- Holiday
- Homework
- HomeworkAttachment
- HomeworkSubmission
- Notice
- Notification

### Finance
- FeeHead
- FeeStructure
- StudentFeeAssignment
- FeeInstallment
- FeePayment
- FeePaymentAllocation
- FeeReceipt
- FeeConcession
- FeeRefund
- FinancialAdjustment

### Examinations
- Examination
- ExaminationSchedule
- AssessmentComponent
- GradeScale
- GradeBand
- StudentMark
- ResultPublication
- ReportCard

### Later modules
- Book
- BookCopy
- LibraryLoan
- Vehicle
- TransportRoute
- TransportStop
- StudentTransportAssignment
- SalaryStructure
- PayrollRun
- Payslip

**Data integrity principles**
- Use surrogate primary keys with appropriate unique business keys.
- Use foreign keys for relational integrity.
- Use `DECIMAL` for money and exact numeric calculations.
- Store dates as `DATE` and timestamps as `DATETIME`/`TIMESTAMP` consistently.
- Store timestamps in UTC where practical and display using Asia/Kolkata.
- Add indexes for common lookup/filter/join paths.
- Define deletion behavior deliberately; financial, attendance and published academic history must not be cascade-deleted casually.
- Use database migrations; do not rely on automatic schema mutation in production.

---

## 7. Non-functional requirements

### 7.1 Security and privacy

- OWASP-aligned secure development practices.
- HTTPS in production.
- Passwords stored only as strong adaptive hashes.
- Backend role/permission checks and record-level authorization.
- DTO allowlists to prevent mass assignment.
- Input validation and output encoding.
- SQL injection protection through parameterized ORM/query practices.
- CORS restricted to approved frontend origins.
- CSRF strategy explicitly selected based on authentication transport.
- Rate limiting for authentication and sensitive endpoints.
- Secure file upload validation: extension, MIME type, size, content signature where feasible; private storage and authorized download.
- Secrets supplied through environment/secret management, never committed.
- Audit log for sensitive access and mutations.
- Data retention, archival and deletion policy approved by school management.
- No sensitive student data in application logs or analytics.

### 7.2 Reliability and data integrity

- Transactional boundaries for payments, fee adjustments, admissions and result publication.
- Idempotency or duplicate protection for critical write endpoints.
- Consistent error response format.
- Automated database backups and tested restore procedure.
- Health/readiness endpoints.
- Graceful handling of database and external-service outages.
- No silent loss of submitted attendance, marks or payments.

### 7.3 Performance and scalability

Initial target assumptions, to be validated against actual school size and hosting:
- Support approximately 2,000 active students and 200 staff accounts without architectural redesign.
- Paginate large lists; do not load all students/transactions at once.
- Index frequently filtered fields.
- Avoid N+1 query patterns.
- Set request, upload and database query timeouts.
- Use background processing for large exports and bulk notifications where needed.
- Performance target: common interactive API operations should generally complete within 2 seconds under the agreed normal load, excluding large exports and external provider latency.

### 7.4 Usability and accessibility

- Responsive desktop, tablet and mobile web layouts.
- Clear navigation by role.
- Accessible labels, keyboard navigation and visible validation messages.
- Consistent empty, loading, success and error states.
- Confirm destructive/high-impact actions.
- Date, currency and number formats suitable for India.
- Avoid exposing unnecessary personal information in list views.

### 7.5 Maintainability

- Layered backend design with clear module boundaries.
- Angular feature-based organization and reusable components.
- DTOs separate from persistence entities.
- Centralized exception handling and validation.
- API documentation.
- Database migration scripts.
- Unit, integration and end-to-end tests.
- Code review and environment-specific configuration.

---

## 8. API and frontend requirements

Detailed endpoint contracts will be documented in API.md after DATABASE.md.

### 8.1 API conventions

- RESTful resource-oriented endpoints under `/api/v1`.
- JSON request/response format.
- DTO-based request and response contracts.
- Pagination, sorting and filtering conventions.
- Consistent validation and error payload.
- OpenAPI/Swagger documentation.
- Explicit status codes and no leakage of internal stack traces.
- Authorization at endpoint and resource level.

### 8.2 Angular application

- Feature modules or standalone feature areas organized by domain.
- Shared UI components and design tokens.
- Route guards for navigation experience.
- HTTP interceptor for authentication and standardized error handling.
- Reactive forms and client-side validation mirrored by backend validation.
- Role-aware navigation.
- No secrets or trusted authorization logic in browser code.
- Centralized environment configuration.
- Unit tests for services/components and end-to-end tests for critical journeys.

---

## 9. Audit, monitoring and operational controls

Audit events should capture, where appropriate:
- Actor user ID.
- Action and target resource.
- Timestamp.
- Outcome.
- Reason/comment for sensitive changes.
- Correlation/request ID.
- Minimal before/after values for auditable changes, avoiding unnecessary sensitive data.

Audit events must not store passwords, tokens, full payment credentials or unnecessary personal data.

Operational monitoring should cover:
- Application health and error rates.
- Database availability and connection pool health.
- Authentication failures and suspicious activity.
- Backup completion and restore verification.
- Storage upload failures.
- Scheduled job failures.
- External integration availability.

---

## 10. Testing and acceptance strategy

Testing requirements will be expanded in TESTING.md.

Minimum coverage:
1. Unit tests for service/business rules.
2. Repository/integration tests against a test database or controlled test environment.
3. Security tests for role and record-level access.
4. API validation and error contract tests.
5. Angular component/service tests.
6. End-to-end tests for admission, attendance, fee collection and result publication.
7. Migration tests from a clean database.
8. Backup and restore rehearsal.
9. Performance smoke tests with representative data.

### Release acceptance checklist

- [ ] Admin can configure the school and academic session.
- [ ] Admin can create roles/users and assign least-privilege permissions.
- [ ] Admission can be completed and student enrolled.
- [ ] Guardian can access only linked child records.
- [ ] Teacher can mark attendance only for assigned class/section.
- [ ] Accountant can collect fees and generate a unique receipt.
- [ ] Duplicate payment submission does not create duplicate collection.
- [ ] Payment reversal/refund is audited and permission-controlled.
- [ ] Teachers can enter marks only for assigned subjects/classes.
- [ ] Results remain private until authorized publication.
- [ ] Student and parent see only permitted records.
- [ ] Unauthorized API requests are denied even if Angular routes are bypassed.
- [ ] Private documents cannot be accessed by unauthorized users.
- [ ] Database backup and restore have been tested.
- [ ] Production configuration contains no committed secrets.
- [ ] Critical workflows pass automated tests.

---

## 11. Delivery roadmap

### Release 0 — Foundation
- Repository structure and development environments.
- Spring Boot and Angular scaffolding.
- MySQL connection and migration framework.
- Logging, validation, exception handling and API documentation.
- Authentication and authorization baseline.

### Release 1 — Core school operations
- School profile and academic session.
- Classes, sections, subjects and assignments.
- Student admissions and profiles.
- Guardian relationships.
- Staff and teacher profiles.
- Student/staff attendance.
- Basic dashboards.

### Release 2 — Finance and examinations
- Fee structures and student fee assignment.
- Collections, receipts, dues and audited adjustments.
- Exam setup, marks, grading and report cards.
- Parent/student result visibility.

### Release 3 — Teaching and communication
- Timetable.
- Homework and submissions.
- Notices and in-app notifications.
- Operational exports and reports.

### Release 4 — Optional operations
- Library.
- Transport.
- Payroll.
- External notification/payment integrations.

### Release 5 — Production hardening
- Security review.
- Performance tests.
- Backup/restore drill.
- Monitoring and alerting.
- Deployment and rollback runbooks.
- School user acceptance testing and training.

---

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Unclear school-specific policies | Conduct stakeholder workshops; keep grading, fees and attendance configurable |
| Unauthorized access to student data | Backend record-level authorization and negative security tests |
| Financial inconsistencies | Atomic transactions, immutable posted transactions, reconciliation and audit |
| Incorrect result calculations | Approved grading configuration and calculation test cases |
| Data loss | Automated backups and regular restore drills |
| Scope expansion | P0/P1/P2 prioritization and change control |
| External provider failure | Integration abstraction, retries where safe and clear failure states |
| Poor performance on large lists | Pagination, indexes, query review and representative load testing |
| Staff adoption challenges | Simple workflows, training and pilot rollout |

---

## 13. Open questions requiring school confirmation

These must be resolved before the relevant modules are finalized:

1. School name, number of campuses (assumed one), approximate student/staff count.
2. Classes offered (e.g. Nursery to XII) and academic session dates.
3. Whether the school uses multiple shifts.
4. Exact attendance policy, late/leave rules and correction approvals.
5. Fee heads, installment rules, concessions, late fees, refunds and receipt format.
6. Payment modes and whether an online payment gateway is required.
7. CBSE assessment components, grade scales, report-card format and publication approvals by class.
8. Parent account model: one guardian login per child, shared guardians, or multiple children per account.
9. Whether students receive individual login accounts at all grade levels.
10. Hindi/English language requirement.
11. SMS, email or WhatsApp provider preference and budget.
12. Document types, size limits and retention policy.
13. Hosting preference, domain, backup retention and recovery expectations.
14. Data import requirements from existing Excel or school software.
15. Required exports and statutory/management reports.

---

## 14. Change control

- This PRD is the baseline for scope and acceptance.
- New requirements must be recorded with business reason, priority, affected modules, data impact, security impact and acceptance criteria.
- Changes to fees, grading, attendance, privacy or permissions require explicit school stakeholder approval.
- Do not implement ambiguous financial or academic policies by guessing.
- Any feature not listed here is not automatically included in the initial release.

# School Management System — UX/UI Design Specification

**Document:** DESIGN.md  
**Version:** 1.0  
**Status:** Initial design baseline — pending school stakeholder review  
**Product:** Single-school CBSE School ERP  
**Scale:** 2,000+ students  
**Academic range:** Nursery to Class XII  
**Shift model:** Single shift  
**Primary interface:** Responsive Angular web application  
**Roles:** School Admin, Principal, Teacher, Accountant, Receptionist, Librarian, Parent and Student  

---

## 1. Design objectives

The interface must help school staff complete frequent tasks accurately and quickly. It should feel like a professional school operations product, not a generic admin template.

Primary design goals:

1. Make daily workflows (attendance, fee collection, admissions and marks entry) easy to find and complete.
2. Present role-specific information without exposing unrelated or sensitive data.
3. Work reliably on desktop, tablet and mobile browsers.
4. Support 2,000+ students through fast search, filters, pagination and focused views.
5. Reduce mistakes in high-impact workflows through validation, previews, confirmations and clear status indicators.
6. Keep the interface accessible, consistent and understandable for users with different levels of technical experience.

### 1.1 Design principles

- **Task-first:** Prioritize common actions over decorative dashboard widgets.
- **Role-aware:** Each role sees relevant navigation and permitted actions.
- **Progressive disclosure:** Show essential information first; place advanced filters and secondary details behind expandable controls.
- **Safe by design:** Confirm irreversible or high-impact actions and explain their consequences.
- **Consistent:** Reuse components, terminology, status styles and interaction patterns.
- **Responsive:** Preserve task completion on small screens, not merely shrink desktop tables.
- **Accessible:** Keyboard support, visible focus, labels, sufficient contrast and clear error messages.

---

## 2. Product navigation and application shell

### 2.1 Shared application shell

The authenticated application uses:

- Left navigation sidebar on desktop.
- Collapsible sidebar on smaller desktop/tablet widths.
- Mobile navigation drawer or compact navigation pattern.
- Top bar with page title/breadcrumb, global search (where permitted), notifications, help and user menu.
- Main content area with consistent spacing and responsive width.
- Optional contextual action area for page-level primary actions.

### 2.2 Desktop layout

Recommended layout:
- Sidebar: approximately 248–272 px expanded; compact icon-only state where useful.
- Top bar: approximately 64–72 px.
- Main content: fluid width with a comfortable maximum content width for forms and detail pages.
- Tables may use available horizontal space; avoid forcing narrow forms into very wide layouts.
- Sticky table headers and filter/action areas only where they improve long-page usability.

### 2.3 Navigation hierarchy

Navigation items are rendered according to backend-provided permissions. Hiding a menu item is not an authorization control.

**School Admin**
- Dashboard
- Admissions
- Students
  - All Students
  - Student Enquiries
  - Enrollments / Promotions
  - Guardians
- Staff
  - Teachers
  - Other Staff
  - Teacher Assignments
- Academics
  - Academic Sessions
  - Classes & Sections
  - Subjects
  - Holidays & Calendar
- Attendance
  - Student Attendance
  - Staff Attendance
  - Attendance Reports
- Fees
  - Fee Heads & Structures
  - Student Fee Assignments
  - Fee Collection
  - Outstanding Dues
  - Receipts
  - Concessions / Refunds (permission-controlled)
- Examinations
  - Exam Setup
  - Marks Entry
  - Result Review
  - Published Results
  - Report Cards
- Timetable
- Homework
- Notices & Notifications
- Reports
- User & Role Management
- School Settings
- Audit Log (restricted)

**Principal**
- Dashboard
- Admissions overview
- Students (read access as permitted)
- Teachers and assignments
- Academics
- Attendance overview
- Examinations and result review
- Timetable
- Notices
- Academic reports

**Teacher**
- Teacher Dashboard
- My Classes
- My Subjects
- Attendance
- Homework
- Marks Entry
- Timetable
- Notices
- My Profile

**Accountant**
- Finance Dashboard
- Student Fee Ledger
- Fee Structures (if permitted)
- Fee Collection
- Receipts
- Outstanding Dues
- Concessions / Refunds (approval-dependent)
- Finance Reports

**Receptionist**
- Admissions / Enquiries
- New Student Application
- Student Search (limited fields)
- Guardian Contact (limited fields)
- Admission Status

**Librarian**
- Library Dashboard
- Book Catalogue
- Book Copies
- Issue / Return
- Overdue List
- Library Reports

**Parent**
- Parent Dashboard
- My Children
- Attendance
- Fees & Receipts
- Homework
- Timetable
- Notices
- Published Results
- Profile

**Student**
- Student Dashboard
- My Profile (limited editable fields)
- Attendance
- Timetable
- Homework
- Notices
- Published Results

---

## 3. Role-specific dashboard designs

### 3.1 School Admin dashboard

**Purpose:** Provide a high-level operational view and shortcuts to daily administration.

Recommended sections:
- Welcome header with current academic session.
- KPI cards:
  - Active students
  - Active staff
  - Today's attendance percentage
  - Pending admission applications
  - Fee collection summary (permission-controlled)
  - Outstanding dues summary (permission-controlled)
- Attendance snapshot by class.
- Recent admissions / pending tasks.
- Fee collection trend (finance permission required).
- Upcoming examinations and school events.
- Quick actions: Add Student, Mark/Review Attendance, Collect Fee, Create Notice.

Do not show personally identifiable student details in aggregate cards. Financial widgets must not appear for users without finance permissions.

### 3.2 Principal dashboard

- Academic session and school-wide overview.
- Class-wise attendance summary.
- Pending result reviews and publication tasks.
- Teacher/class coverage overview.
- Upcoming exams and calendar.
- Academic performance reports after publication.
- Notices and approval queue.

### 3.3 Teacher dashboard

- Today's timetable.
- Assigned classes and subjects.
- Attendance tasks for today's scheduled classes.
- Homework due / pending review.
- Marks-entry tasks and deadlines.
- Recent notices.
- Quick actions limited to assigned classes and subjects.

### 3.4 Accountant dashboard

- Today's collections.
- Month-to-date collections.
- Outstanding dues.
- Upcoming installment due dates.
- Recent receipts.
- Failed or pending reconciliation items (if applicable).
- Quick actions: Find Student, Collect Fee, Reprint Receipt.

Never display full payment credentials or sensitive banking details.

### 3.5 Receptionist dashboard

- New enquiries.
- Applications awaiting review.
- Incomplete applications.
- Recent admission activity.
- Quick action to register an enquiry/application.
- Search limited to information required for admission duties.

### 3.6 Parent dashboard

- Child selector when multiple children are linked.
- Child name, class and section.
- Today's attendance / recent attendance.
- Fee balance and next due date.
- Homework due soon.
- Upcoming timetable/exam information.
- Latest notices.
- Published results.

A parent must never be able to switch to or search for an unlinked child.

### 3.7 Student dashboard

- Student's own class and section.
- Today's timetable.
- Attendance summary.
- Homework due soon.
- Upcoming examinations.
- Latest notices.
- Published results.

---

## 4. Screen inventory and page requirements

### 4.1 Authentication

**Login**
- School logo/name.
- Identifier field (email/username/phone according to account policy).
- Password field with show/hide control.
- Forgot password link.
- Clear validation and generic authentication error.
- Loading and disabled-submit state.
- No public role selector.

**Password reset**
- Request reset.
- Verify reset token through approved flow.
- Set new password and confirm.
- Show success and return-to-login action.
- Do not reveal whether an account exists in public reset responses.

### 4.2 Admissions

**Admission enquiry/application list**
- Search by applicant/student name, enquiry/application number and permitted contact field.
- Filters: academic session, applied class, status and date range.
- Server-side pagination and sorting.
- Columns: application number, applicant name, applied class, guardian contact (masked/limited), application date, status, assigned staff and actions.
- Primary action: New Enquiry / New Application.
- Bulk export only for authorized roles and with an audit event.

**Admission form**
- Step-based form:
  1. Student details
  2. Guardian details
  3. Address and emergency contact
  4. Previous school / academic information
  5. Documents
  6. Review and submit
- Save draft where policy allows.
- Clearly distinguish required and optional fields.
- Prevent duplicate submissions.
- Show field-level validation and a review summary.

**Application detail**
- Application status and timeline.
- Student and guardian information.
- Document checklist with secure preview/download.
- Internal notes visible only to authorized staff.
- Approve / Reject / Request Information actions with reason where required.
- Admission confirmation and enrollment action after approval.

### 4.3 Student management

**Student list**
- Search by admission number, student name and permitted identifiers.
- Filters: academic session, class, section, status and admission date.
- Server-side pagination; default page size 25 or 50, configurable.
- Columns: admission number, student name, class-section, guardian name/contact (masked where appropriate), status and actions.
- Avoid displaying full date of birth, full address or sensitive identifiers in the default list.
- Actions: View, Edit (permission-controlled), Enrollment History.

**Student profile**
Use tabs or sections:
- Overview
- Personal & Contact
- Guardians
- Academic / Enrollment History
- Attendance
- Fees (permission-controlled)
- Examinations / Results
- Documents
- Audit / Activity (restricted)

Show status, current session/class/section and key actions in a clear profile header.

**Promotion / transfer**
- Select source session and target session.
- Preview selected students and target class/section.
- Validate capacity and eligibility rules configured by school.
- Require confirmation and record actor/time.
- Preserve previous enrollment history; do not overwrite historical records.

### 4.4 Teacher and staff management

**Staff list**
- Search by employee ID, name and department.
- Filters by designation, employment status and department.
- Server-side pagination.
- Columns: employee ID, name, designation, department, status and actions.

**Staff profile**
- Personal/contact information.
- Employment details.
- Assigned subjects/classes.
- Attendance (permission-controlled).
- Documents.
- Account and role status (restricted).

**Teacher assignment**
- Select academic session, class, section, subject and teacher.
- Show conflicts or duplicate assignments.
- Confirm assignment and preserve assignment history.

### 4.5 Academics setup

**Academic session**
- Session name, start date, end date and status.
- Active-session indicator.
- Confirmation before changing active session.
- Historical sessions remain viewable.

**Classes and sections**
- Class/grade name and display order.
- Sections associated with a class and session.
- Capacity as optional configurable value.
- Active/inactive state.
- Prevent duplicate class/section identifiers within the relevant scope.

**Subjects**
- Subject name/code and type (school-configured).
- Map subjects to classes and academic sessions.
- Assign responsible teachers separately.

**Calendar and holidays**
- Calendar view plus list view.
- Holiday name, date/range and applicability.
- Clear indication of school working/non-working days.
- Attendance screens must use the same configured calendar rules.

### 4.6 Attendance

**Class attendance list**
- Date selector defaulting to current local date.
- Class and section selectors limited to teacher assignments where relevant.
- Student roster with admission number, name and attendance status.
- Quick controls for Mark All Present and per-student status.
- Clear unsaved/submitted/finalized state.
- Save draft/submit behavior according to policy.
- Show students already marked and prevent accidental duplicate records.

**Attendance review**
- Filters by date range, class, section and status.
- Summary counts and percentage.
- Corrections require a reason and permission.
- Show correction history.
- Export only for authorized roles.

**Mobile behavior**
- Use a compact student card/list with large status controls.
- Preserve visible student name and status.
- Avoid a wide spreadsheet-style table on phones.

### 4.7 Fees

**Fee structure**
- Academic session, class, fee head, amount and applicable rules.
- Installment schedule and due dates.
- Effective dates and status.
- Preview impact before assigning to students.
- Changes to an existing structure must not silently rewrite historical student charges.

**Student fee ledger**
- Student identity and current enrollment.
- Charge/instalment list.
- Concessions and approved adjustments.
- Payments and receipts.
- Outstanding balance.
- Clear transaction chronology.

**Collect fee**
- Search/select student.
- Display current due items and outstanding amount.
- Enter amount, payment date, mode and reference.
- Allow partial payment only according to configured policy.
- Show a final review summary before posting.
- Warn about duplicate/previously submitted payment where detected.
- On success, show receipt number and Print/Download action.
- Do not treat a client-side success screen as proof of payment until the server confirms commit.

**Receipt**
- School identity and contact.
- Unique receipt number.
- Student/admission number/class/section.
- Payment date, amount, mode and reference (masked if sensitive).
- Fee heads/installments covered.
- Collected by.
- Print-friendly A4 layout and compact receipt layout if school requests it.

**Refund/reversal**
- Separate workflow from collection.
- Reason, amount, source transaction and approval state.
- Confirmation and audit history.
- Never expose a destructive delete action for posted financial transactions.

### 4.8 Examinations and results

**Exam setup**
- Exam name/category, session, classes, schedule and status.
- Subject and assessment component configuration.
- Maximum marks, pass criteria and grading policy.
- Validate schedule conflicts.

**Marks entry**
- Class/section/subject/exam context visible at all times.
- Roster with student identifier, name, maximum marks and marks input.
- Draft save and submission state.
- Validate numeric range and absent/exempt rules configured by school.
- Show progress and unsaved changes.
- Teachers see only assigned subjects/classes.

**Result review and publication**
- Summary of missing marks and validation issues.
- Preview calculated totals/grades.
- Review and approval action with permission check.
- Publish confirmation explaining parent/student visibility.
- Corrections require a reason and create a new audit event.

**Report card**
- School branding.
- Student identity and academic session.
- Exam/assessment breakdown.
- Subject-wise marks/grades.
- Configured totals, grades and remarks.
- Attendance summary if school policy requires it.
- Authorized signature areas as configured.
- Print/PDF layout; published version should be reproducible.

### 4.9 Timetable

- Week view and day view.
- Class/section timetable.
- Teacher timetable.
- Period, subject, teacher and room.
- Conflict indicators.
- Draft and published states.
- Mobile layout switches to a day/period list.

### 4.10 Homework

**Homework list**
- Filters: class, section, subject, teacher, due date and status.
- Teacher sees assigned groups only.
- Parent/student sees only relevant child/student assignments.

**Homework create/edit**
- Class/section/subject, title, instructions, assigned date, due date and attachment.
- Preview target audience before publishing.
- Edit history or revision state for published work.

**Submission/review**
- Submission status and timestamp.
- Secure file access.
- Teacher feedback/marking if enabled.
- Students cannot view another student's submission.

### 4.11 Notices and notifications

- Notice list with audience, publish date, expiry and status.
- Compose screen with audience targeting.
- Preview audience count and sample scope before publishing.
- Draft, scheduled (if supported), published and expired states.
- In-app notification inbox with read/unread state.
- Avoid exposing recipients' private contact information.

### 4.12 Reports

Report catalogue grouped by:
- Students and admissions.
- Attendance.
- Fees and collections.
- Examinations and results.
- Staff.
- Library/transport/payroll in later phases.

Each report screen should provide:
- Clear purpose and data scope.
- Required filters.
- Date range and academic session.
- Preview before export.
- Export format and generated timestamp.
- Permission check before generation and download.
- Background job/progress state for large exports.

---

## 5. Search, filtering and 2,000+ student usability

The system must not attempt to load the full student directory or all transaction history into the browser.

### 5.1 Global search

- Search only resources the current user is authorized to discover.
- Results grouped by permitted resource type.
- Mask sensitive fields.
- Rate-limit or debounce requests.
- Avoid exposing whether a protected student/account exists to unauthorized users.

### 5.2 List behavior

- Server-side pagination, sorting and filtering.
- Default page size 25; allow 50 where useful.
- Preserve filters when navigating to a record and returning to the list where practical.
- Show total result count only when the backend can safely provide it.
- Provide clear empty, loading, error and no-results states.
- Use stable sort order to prevent records jumping between pages.
- For bulk operations, require selection preview, permission check and confirmation.

### 5.3 Bulk import

Student/staff import should be a guided workflow:
1. Download approved CSV/XLSX template.
2. Upload file.
3. Validate file size/type and parse safely.
4. Preview rows and validation errors.
5. Download error report.
6. Confirm import.
7. Process in controlled batches.
8. Show imported, skipped and failed counts.
9. Record actor, timestamp and import summary.

Do not silently skip invalid rows or create duplicate students. Exact matching and duplicate resolution rules must be approved before implementation.

---

## 6. Visual design system

### 6.1 Visual direction

Use a calm, professional education/administration visual language:
- Neutral page backgrounds.
- High-contrast text.
- One primary brand color selected with the school.
- Restrained semantic colors for success, warning, danger and information.
- Consistent card borders, radii and shadows.
- Avoid excessive gradients, animated decorations and dense dashboard clutter.

### 6.2 Tokens (initial proposal)

These are starting tokens, not final school branding:

| Token | Proposed use |
|---|---|
| Primary | Main actions, selected navigation, links |
| Secondary | Secondary actions and supporting accents |
| Success | Completed/paid/present/published |
| Warning | Pending/due/late/review required |
| Danger | Failed/overdue/rejected/destructive action |
| Info | Neutral guidance and informational status |
| Surface | Cards, dialogs and panels |
| Background | Application page background |
| Border | Dividers, inputs and table boundaries |
| Text primary | Main content |
| Text secondary | Supporting labels and metadata |

Color must never be the only way to communicate status; pair it with text and/or an icon.

### 6.3 Typography and spacing

- Use a highly legible sans-serif font with reliable Latin and Devanagari glyph support if Hindi is enabled.
- Establish a consistent type scale for page titles, section headings, body text, labels and helper text.
- Use a spacing scale based on 4 px increments.
- Use consistent field heights and button sizes.
- Keep dense data tables readable; do not shrink text excessively to fit more columns.

### 6.4 Components

Create reusable components for:
- App shell, sidebar, top bar and breadcrumbs.
- Page header and action toolbar.
- KPI/stat cards.
- Data table with server pagination.
- Search and filter panel.
- Form fields and validation messages.
- Status badge/chip.
- Confirmation dialog.
- Side drawer/detail panel.
- File upload and document preview.
- Empty/loading/error states.
- Toast/notification feedback.
- Date range selector.
- Currency display and receipt print layout.

Use Angular Material or an approved component system consistently; avoid mixing several UI libraries without a clear reason.

---

## 7. Responsive behavior

### Desktop (approximately 1200 px and wider)
- Full sidebar and data tables.
- Multi-column forms and dashboards where useful.
- Persistent page actions for complex operational screens.

### Tablet (approximately 768–1199 px)
- Collapsible sidebar.
- Two-column dashboard cards where space allows.
- Filter drawer or collapsible filter panel.
- Tables may scroll horizontally only where necessary.

### Mobile (below approximately 768 px)
- Drawer/compact navigation.
- Single-column forms.
- Stacked summary cards.
- Student attendance as compact list/cards.
- Fee collection and marks entry as focused forms/lists.
- Tables convert to cards or provide a deliberate horizontal-scroll experience.
- Large touch targets and clear confirmation dialogs.
- Avoid critical actions that require hover.

Responsive breakpoints are implementation starting points and should be validated on real devices.

---

## 8. Interaction and state requirements

Every data-driven screen must define:
- Initial/loading state.
- Empty state.
- Success state.
- Validation error state.
- Server/network error state.
- Permission-denied state.
- Stale/conflict state where concurrent edits are possible.

### 8.1 Forms
- Label every field.
- Mark required fields.
- Explain format and business constraints.
- Preserve entered data after recoverable server errors where safe.
- Prevent duplicate submit while a request is in progress.
- Show a concise field-level message and a page-level summary for long forms.

### 8.2 Destructive and sensitive actions
Require a confirmation dialog for:
- Deactivation/withdrawal.
- Fee reversal/refund.
- Concession approval.
- Result publication or correction.
- Academic promotion.
- Bulk import/updates.
- User role/permission changes.

The dialog must explain the target, effect and whether the action can be reversed. Ask for a reason where policy requires it.

### 8.3 Concurrent editing
For records that may be edited by multiple staff members:
- Show last-updated metadata where useful.
- Use optimistic locking/version checks or another approved concurrency strategy.
- If stale data is detected, explain that another user changed the record and require refresh/review rather than silently overwriting.

---

## 9. Accessibility and localization

- Keyboard-accessible navigation and controls.
- Visible focus indicator.
- Semantic headings and form labels.
- Dialog focus management.
- Accessible error announcements.
- Sufficient color contrast.
- Tables with meaningful headers.
- Do not rely on color alone.
- Use Indian number and currency formatting.
- Use Asia/Kolkata for displayed school times.
- Keep internal date/time formats consistent.
- Hindi UI localization is a pending stakeholder decision; if approved, use translation keys rather than hard-coded strings.

---

## 10. UX security and privacy rules

- Never render actions the user is not permitted to use, while still enforcing permission checks on the server.
- Do not put private student documents on public URLs.
- Mask guardian contact details in broad lists when full values are not necessary.
- Do not expose passwords, access tokens, internal IDs or security metadata in the UI.
- Parent portal must scope every child view to the authenticated guardian relationship.
- Student portal must scope all data to the authenticated student.
- Teacher screens must scope classes/subjects to current assignments.
- Financial screens must require finance permissions.
- Result screens must respect draft/review/published visibility.
- Exports must apply the same authorization and data minimization as on-screen views.
- Avoid sensitive information in browser notifications, page titles and URLs.

---

## 11. UX performance requirements

- Use server-side pagination for student, staff, attendance, fee and result lists.
- Debounce search inputs and cancel stale requests where practical.
- Load dashboard summaries through purpose-built aggregate endpoints rather than downloading large datasets.
- Lazy-load feature routes and heavy screens.
- Avoid rendering thousands of DOM rows at once.
- Use virtual scrolling only where it improves a measured workflow and does not compromise accessibility.
- Provide progress and cancellation behavior for long-running exports/imports.
- Cache only non-sensitive reference data where safe; invalidate it when academic configuration changes.
- Measure real user workflows with representative data for 2,000+ students.

---

## 12. Design validation and acceptance checklist

- [ ] Every role has a defined navigation and dashboard.
- [ ] Users see only permitted navigation/actions.
- [ ] Backend authorization remains authoritative.
- [ ] Admission can be completed without losing form data on recoverable errors.
- [ ] Student lists support server-side pagination, filters and stable sorting.
- [ ] Student profiles organize academic, guardian, finance and document information by permission.
- [ ] Teacher attendance is usable on desktop and mobile.
- [ ] Fee collection includes a review step and server-confirmed receipt state.
- [ ] Financial reversals/refunds are visually distinct from ordinary edits.
- [ ] Marks entry shows class, section, subject and exam context clearly.
- [ ] Draft results are not shown to parents/students.
- [ ] Parent can switch only between linked children.
- [ ] Student sees only their own records.
- [ ] Large exports/imports show progress and results.
- [ ] All key screens have loading, empty, error and permission-denied states.
- [ ] Keyboard navigation and visible focus are verified.
- [ ] Responsive behavior is tested at desktop, tablet and mobile widths.
- [ ] No sensitive information is unnecessarily exposed in lists, URLs or notifications.

---

## 13. Decisions still needed from the school

1. Official school name, logo and brand colors.
2. Whether Hindi UI is required in the first release or English-only is acceptable.
3. Exact class naming: Nursery, LKG, UKG and Classes I–XII (assumed; confirm).
4. Whether each class has fixed section names (A/B/C etc.) or configurable sections.
5. School working days, period timings and lunch/break structure.
6. Whether parent and student portals require separate login accounts for all grades.
7. Whether a parent may be linked to multiple children and whether multiple guardians may access one child.
8. Required receipt size/layout and school-specific report-card design.
9. Whether bulk import must support existing Excel files and which columns are available.
10. Any existing school software whose workflows or data need migration.

---


# PART III — SOLUTION ARCHITECTURE

## 16. Architecture goals and constraints

The system is a single-school, single-deployment School ERP for one CBSE school, Nursery to Class XII, single shift, 2,000+ students. The architecture should support growth in data volume and concurrent users without introducing distributed-system complexity prematurely.

**Chosen style:** Modular monolith.

- One Angular web application.
- One Spring Boot REST API deployment.
- One MySQL relational database.
- Private object/file storage behind an application storage abstraction.
- Optional email/SMS/WhatsApp and payment providers behind integration interfaces.
- Background processing for long-running imports, exports and scheduled notifications where required.

Do not introduce microservices, Kubernetes, event streaming or Redis solely for fashion. Add infrastructure only when measured requirements justify it.

## 17. Logical architecture

### 17.1 Frontend

Angular is responsible for:
- Rendering role-aware user journeys.
- Form state and client-side usability validation.
- Calling versioned REST APIs.
- Displaying loading, empty, success, validation, permission and server-error states.
- Protecting navigation with route guards for user experience.
- Never being the authority for permissions, fee calculations, grades, student ownership or other business rules.

Suggested Angular organization:

```text
school-management-frontend/
  src/
    app/
      core/
        auth/
        guards/
        interceptors/
        services/
        models/
      shared/
        components/
        directives/
        pipes/
        validators/
      layout/
        admin-shell/
        portal-shell/
      features/
        dashboard/
        admissions/
        students/
        staff/
        academics/
        attendance/
        fees/
        examinations/
        timetable/
        homework/
        notices/
        reports/
        library/
        transport/
        payroll/
      app.routes.ts
      app.config.ts
    assets/
    environments/
```

Use Angular standalone components or a consistent feature-module approach; do not mix patterns arbitrarily. Lazy-load major feature routes. Keep API models separate from UI view models. Centralize API base URL and environment configuration. Never place secrets in frontend environment files.

### 17.2 Backend

Spring Boot exposes `/api/v1/**` REST endpoints. Keep strict dependency direction:

```text
Controller -> Application/Service -> Domain rules -> Repository interface
                                            |
                                      Infrastructure adapters
```

Controllers handle HTTP concerns only. Services coordinate use cases and transactions. Domain/business logic must not be duplicated in controllers or Angular. Repositories handle persistence. DTOs are the API contract; JPA entities are never returned directly.

Suggested Maven backend organization:

```text
school-management-backend/
  src/main/java/<base-package>/
    SchoolManagementApplication.java
    config/
    security/
    common/
      exception/
      response/
      validation/
      audit/
      pagination/
      util/
    identity/
      controller/
      service/
      domain/
      repository/
      dto/
    school/
    academic/
    admission/
    student/
    guardian/
    staff/
    attendance/
    finance/
    examination/
    timetable/
    homework/
    communication/
    reporting/
    storage/
    integration/
  src/main/resources/
    application.yml
    application-local.yml
    application-test.yml
    db/migration/
  src/test/java/<base-package>/
```

Each business module should own its use cases, DTOs and persistence access. Avoid a giant shared service or cross-module repository access. Cross-module operations should go through explicit application services/interfaces.

### 17.3 Backend layering rules

- `controller`: HTTP request mapping, authentication context extraction, DTO binding and response codes.
- `dto`: request/response contracts; use explicit request allowlists.
- `service` / `application`: use cases, authorization context checks and transaction boundaries.
- `domain`: business rules, state transitions and value objects where justified.
- `repository`: persistence interfaces and query definitions.
- `infrastructure`: storage, email, SMS, payment and other external adapters.
- `config`: framework configuration, never business workflows.

Do not:
- Return entities directly.
- Accept entity objects as request bodies.
- Put business rules in Angular.
- Trust a client-supplied user ID as proof of ownership.
- Use generic update endpoints that permit mass assignment.
- Swallow exceptions or return success when a transaction failed.
- Log secrets, passwords, tokens or unnecessary student information.

## 18. Core technical decisions

| Concern | Decision |
|---|---|
| Architecture | Modular monolith |
| Frontend | Angular |
| Backend | Java + Spring Boot |
| API | REST, JSON, versioned `/api/v1` |
| Persistence | Spring Data JPA / Hibernate |
| Database | MySQL with InnoDB |
| Schema migrations | Flyway |
| Build | Maven |
| API documentation | OpenAPI / Swagger |
| Authentication | Spring Security; token/session transport finalized in security section |
| Authorization | Role + permission + record-level checks |
| Validation | Jakarta Bean Validation plus domain validation |
| Mapping | Explicit DTO mapping; MapStruct optional |
| Testing | JUnit 5, Mockito, Spring Boot Test, Testcontainers where feasible, Angular test tooling |
| Logging | Structured application logs with correlation/request ID |
| File storage | Private object storage adapter; local private storage for development only |
| Deployment | Reverse proxy + Angular static hosting + Spring Boot service + managed/backed-up MySQL |
| CI | Build, tests, dependency/security checks and artifact creation |

## 19. Authentication and authorization architecture

### 19.1 Identity model

A login account is separate from the person's business profile. A `User` may be associated with a staff, teacher, student or guardian profile according to approved rules. Do not duplicate credentials in student/teacher tables.

### 19.2 Authentication flow

- Login verifies credentials through Spring Security.
- Passwords are stored with BCrypt or Argon2 using a reviewed configuration.
- Authentication token/session is issued only after successful authentication.
- The exact transport strategy must be chosen before implementation:
  - Prefer secure, HttpOnly, Secure, SameSite cookies for browser sessions when deployment topology supports it, with a deliberate CSRF defense; or
  - Use short-lived access tokens and a carefully protected refresh-token strategy. Avoid storing long-lived bearer tokens in localStorage.
- Logout/revocation behavior must be defined and tested.
- Password reset uses expiring, single-use, hashed reset tokens.
- Rate-limit login and reset requests; use generic public responses to prevent account enumeration.

### 19.3 Authorization model

Implement:
1. Role permissions for broad capabilities.
2. Resource-level checks for specific records.
3. Relationship checks for parent-child and teacher-assignment access.
4. Business-state checks for actions such as result publication and payment reversal.

Example permissions (names are illustrative):
- `STUDENT_READ`, `STUDENT_CREATE`, `STUDENT_UPDATE`, `STUDENT_EXPORT`
- `ATTENDANCE_MARK`, `ATTENDANCE_REVIEW`, `ATTENDANCE_CORRECT`
- `FEE_READ`, `FEE_COLLECT`, `FEE_CONCESSION_APPROVE`, `FEE_REFUND_APPROVE`
- `EXAM_MARKS_ENTER`, `RESULT_REVIEW`, `RESULT_PUBLISH`
- `USER_MANAGE`, `ROLE_MANAGE`, `AUDIT_READ`

Use deny-by-default. Seed initial roles and permissions via controlled migrations/bootstrap process. Never allow a normal user to grant permissions to themselves.

## 20. Deployment and environment architecture

### 20.1 Environments

- `local`: developer machine, local MySQL or disposable test database, local file storage adapter.
- `test`: automated test environment with isolated database and fake external providers.
- `staging`: production-like environment with synthetic or properly anonymized data.
- `production`: real school data, strict secrets management, HTTPS, backups, monitoring and restricted administration.

### 20.2 Production topology

```text
Browser
  |
HTTPS / DNS
  |
Reverse Proxy / TLS termination
  |------------------------------|
  |                              |
Angular static assets        /api/v1/*
                                 |
                         Spring Boot service
                                 |
                 |---------------|----------------|
                 |               |                |
              MySQL        Private file store   External providers
            (backups)       (documents)       (email/SMS/payment)
```

- Frontend and API may use one domain with `/api` reverse proxying to simplify CORS and cookie policy.
- Database must not be publicly exposed.
- Restrict inbound ports to required services.
- Use separate database credentials with least privilege.
- Keep secrets outside source control.
- Use TLS for browser-to-server and server-to-provider connections.
- Define health/readiness endpoints without exposing sensitive diagnostics.
- Document deployment, rollback and database migration order before production release.

### 20.3 Backup and recovery

- Automated encrypted database backups.
- Backup retention approved by school management.
- File storage backup/versioning or equivalent recovery strategy.
- Periodic restore drills into an isolated environment.
- Document recovery point objective (RPO) and recovery time objective (RTO) with the school; do not claim values before operational approval.
- Backups must be access-controlled and must not be stored in public web directories.

---

# PART IV — DATABASE DESIGN BASELINE

## 21. Database conventions

- MySQL 8.x or a currently supported MySQL LTS/GA release approved at implementation time.
- InnoDB storage engine.
- `utf8mb4` character set and an explicitly selected collation.
- Use `BIGINT` or another consistent key strategy for high-volume entities; choose once and apply consistently.
- Use `DECIMAL(12,2)` or a reviewed precision for INR monetary values.
- Use `DATE` for school dates and a consistent timestamp convention for event times.
- Prefer UTC timestamps in storage and convert to `Asia/Kolkata` for display.
- Use Flyway versioned migrations; never rely on Hibernate `ddl-auto=update` in production.
- Add `created_at`, `updated_at` and actor metadata where appropriate.
- Use optimistic version columns for records that may be edited concurrently.
- Use foreign keys and unique constraints for critical relationships.
- Avoid physical deletion of financial, attendance and published academic history.

## 22. Core logical schema

This is a logical baseline. Exact column definitions, indexes, nullability and migration scripts must be reviewed before coding.

### 22.1 Identity and access

**users**
- id (PK)
- username (unique)
- email (nullable, unique where present)
- phone (nullable; uniqueness policy to be approved)
- password_hash
- status
- last_login_at
- created_at, updated_at

**roles**
- id (PK), code (unique), name, description, system_role

**permissions**
- id (PK), code (unique), description

**user_roles**
- user_id (FK), role_id (FK), assigned_by, assigned_at
- unique(user_id, role_id)

**role_permissions**
- role_id (FK), permission_id (FK)
- unique(role_id, permission_id)

**password_reset_tokens**
- id, user_id (FK), token_hash, expires_at, used_at, created_at

### 22.2 School and academics

**school_profile**
- id, school_name, board, affiliation_number (optional), address, contact details, logo storage key, timezone, currency

**academic_sessions**
- id, name, start_date, end_date, status, is_active

**classes**
- id, name, display_order, level/category, status

**sections**
- id, academic_session_id (FK), class_id (FK), name, capacity (optional), status
- unique(academic_session_id, class_id, name)

**subjects**
- id, code, name, subject_type, status

**class_subjects**
- id, academic_session_id (FK), class_id (FK), subject_id (FK), max_marks policy/reference
- unique(academic_session_id, class_id, subject_id)

**teacher_assignments**
- id, academic_session_id, teacher_id, class_id, section_id, subject_id, effective dates, status

**holidays**
- id, academic_session_id, title, start_date, end_date, applicability, status

### 22.3 Students and guardians

**students**
- id, admission_number (unique), first_name, middle_name, last_name, date_of_birth, gender (policy-controlled), address fields, emergency details, photo_storage_key, lifecycle_status, created_at, updated_at

**guardians**
- id, name, relationship, phone, email, address, occupation (optional)

**student_guardians**
- id, student_id (FK), guardian_id (FK), is_primary, can_pickup (if required), portal_access_status
- unique(student_id, guardian_id)

**student_enrollments**
- id, student_id (FK), academic_session_id (FK), class_id (FK), section_id (FK), roll_number (nullable), start_date, end_date, status
- unique(student_id, academic_session_id) where the business rule permits one active enrollment per session; enforce the exact active/history rule carefully.

**student_documents**
- id, student_id (FK), document_type, storage_key, original_filename, content_type, size_bytes, uploaded_by, uploaded_at, verification_status

### 22.4 Staff

**staff**
- id, employee_number (unique), first_name, last_name, phone, email, designation, department, joining_date, employment_status

**teacher_profiles**
- id, staff_id (FK unique), qualification and other approved teaching metadata

**staff_documents**
- id, staff_id (FK), document_type, storage_key, metadata, uploaded_at

### 22.5 Attendance

**student_attendance**
- id, student_id (FK), academic_session_id (FK), section_id (FK), attendance_date, status, marked_by, finalized_at, version
- unique(student_id, attendance_date, applicable attendance period)

**staff_attendance**
- id, staff_id (FK), attendance_date, status, marked_by, version
- unique(staff_id, attendance_date)

**attendance_corrections**
- id, attendance_record_id, old_status, new_status, reason, changed_by, changed_at

### 22.6 Finance

**fee_heads**
- id, code, name, description, status

**fee_structures**
- id, academic_session_id, class_id, fee_head_id, amount DECIMAL, effective dates, status

**student_fee_assignments**
- id, student_id, academic_session_id, fee_structure_id, assigned_amount DECIMAL, status

**fee_installments**
- id, student_fee_assignment_id, installment_name, due_date, amount DECIMAL, status

**fee_payments**
- id, payment_number (unique), student_id, payment_date, total_amount DECIMAL, payment_mode, reference_number, status, collected_by, idempotency_key (unique within defined scope)

**fee_payment_allocations**
- id, fee_payment_id, fee_installment_id, allocated_amount DECIMAL

**fee_receipts**
- id, receipt_number (unique), fee_payment_id (FK unique), issued_at, issued_by, storage_key (optional generated artifact)

**fee_concessions**
- id, student_fee_assignment_id, amount/percentage, reason, approval_status, requested_by, approved_by, approved_at

**fee_refunds**
- id, fee_payment_id, amount DECIMAL, reason, status, requested_by, approved_by, processed_at, external_reference

### 22.7 Examinations

**examinations**
- id, academic_session_id, name, category, start_date, end_date, status

**examination_schedules**
- id, examination_id, class_id, section_id (nullable if class-wide), subject_id, exam_date, max_marks DECIMAL, pass_marks DECIMAL

**grade_scales**
- id, academic_session_id, name, status

**grade_bands**
- id, grade_scale_id, minimum_percentage, maximum_percentage, grade_label, remarks

**student_marks**
- id, examination_schedule_id, student_id, marks_obtained DECIMAL, attendance_status, entered_by, status, version

**result_publications**
- id, examination_id, class_id, section_id, publication_status, published_by, published_at, revision_number

### 22.8 Other modules

**timetable_periods**, **timetable_entries**, **homework**, **homework_attachments**, **homework_submissions**, **notices**, **notifications**, **audit_events**.

Library, transport and payroll entities are introduced only when those modules are approved for implementation.

## 23. Critical database constraints and indexes

Candidate indexes to validate using query plans:
- `students(admission_number)` unique.
- `students(last_name, first_name)` for permitted name search.
- `student_enrollments(academic_session_id, class_id, section_id, status)`.
- `student_attendance(attendance_date, section_id, status)`.
- `student_attendance(student_id, attendance_date)` unique under the attendance-period rule.
- `staff(employee_number)` unique.
- `fee_payments(student_id, payment_date)`.
- `fee_payments(payment_number)` unique.
- `fee_installments(due_date, status)`.
- `student_marks(examination_schedule_id, student_id)` unique.
- `notices(status, publish_at, expiry_at)`.

Do not add indexes blindly; verify query plans and write overhead. Avoid indexing every column.

## 24. Data lifecycle and integrity

- Use status transitions rather than deleting operational records.
- Use restrictive foreign keys for financial and published academic records.
- Define archival rules for former students and old academic sessions.
- Keep historical enrollment and teacher-assignment records.
- Ensure fee ledger totals reconcile to charges, concessions, payments, allocations, refunds and adjustments.
- Ensure result publication snapshots or versioning allow previously issued report cards to be reproduced.
- Run migrations in staging before production.
- Seed only non-sensitive reference data and initial permissions; do not seed production credentials.

---

# PART V — API DESIGN BASELINE

## 25. API conventions

- Base path: `/api/v1`.
- JSON request and response bodies.
- ISO 8601 dates/timestamps in API contracts.
- Currency amounts serialized as decimal-safe strings or JSON numbers with documented precision; frontend must not use binary floating-point arithmetic for financial calculations.
- DTOs only; no direct entity serialization.
- Server-side pagination for large collections.
- Consistent error response shape.
- OpenAPI documentation generated from implementation and reviewed against this contract.
- Idempotency protection for critical payment/import operations.

### 25.1 Standard paginated response

```json
{
  "content": [],
  "page": 0,
  "size": 25,
  "totalElements": 0,
  "totalPages": 0,
  "sort": "createdAt,desc"
}
```

### 25.2 Standard error response

```json
{
  "timestamp": "2026-01-01T10:00:00Z",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "Please correct the highlighted fields.",
  "fieldErrors": [
    {
      "field": "studentName",
      "code": "NotBlank",
      "message": "Student name is required."
    }
  ],
  "requestId": "correlation-id"
}
```

Do not return stack traces, SQL details, secrets or internal class names.

## 26. Endpoint inventory

The following is an initial contract inventory, not permission to implement every P2 module immediately.

### Authentication and users
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh` (only if refresh-token design is selected)
- `POST /auth/password-reset/request`
- `POST /auth/password-reset/confirm`
- `GET /auth/me`
- `GET /users`
- `POST /users`
- `GET /users/{userId}`
- `PATCH /users/{userId}/status`
- `GET /roles`
- `PUT /users/{userId}/roles`

### School and academics
- `GET /school/profile`
- `PUT /school/profile`
- `GET /academic-sessions`
- `POST /academic-sessions`
- `PATCH /academic-sessions/{id}`
- `GET /classes`
- `POST /classes`
- `GET /sections`
- `POST /sections`
- `GET /subjects`
- `POST /subjects`
- `POST /teacher-assignments`

### Admissions and students
- `GET /admissions`
- `POST /admissions`
- `GET /admissions/{id}`
- `POST /admissions/{id}/approve`
- `POST /admissions/{id}/reject`
- `GET /students`
- `POST /students`
- `GET /students/{id}`
- `PATCH /students/{id}`
- `GET /students/{id}/enrollments`
- `POST /students/{id}/enrollments`
- `POST /students/bulk-import/validate`
- `POST /students/bulk-import/confirm`

### Staff
- `GET /staff`
- `POST /staff`
- `GET /staff/{id}`
- `PATCH /staff/{id}`
- `POST /teacher-assignments`

### Attendance
- `GET /attendance/students`
- `POST /attendance/students/bulk`
- `GET /attendance/students/summary`
- `POST /attendance/students/{id}/corrections`
- `GET /attendance/staff`
- `POST /attendance/staff/bulk`

### Fees
- `GET /fees/structures`
- `POST /fees/structures`
- `POST /fees/student-assignments`
- `GET /students/{id}/fee-ledger`
- `POST /fees/payments`
- `GET /fees/payments/{id}`
- `GET /fees/receipts/{id}`
- `POST /fees/concessions`
- `POST /fees/concessions/{id}/approve`
- `POST /fees/refunds`
- `POST /fees/refunds/{id}/approve`

### Examinations
- `GET /examinations`
- `POST /examinations`
- `POST /examinations/{id}/schedules`
- `GET /examinations/{id}/marks`
- `PUT /examinations/{id}/marks`
- `POST /examinations/{id}/review`
- `POST /examinations/{id}/publish`
- `GET /students/{id}/report-cards`

### Timetable, homework and notices
- `GET /timetable/classes/{classId}/sections/{sectionId}`
- `GET /timetable/teachers/{teacherId}`
- `POST /homework`
- `GET /homework`
- `POST /homework/{id}/submissions`
- `GET /notices`
- `POST /notices`
- `POST /notices/{id}/publish`
- `GET /notifications`

### Reporting and operations
- `GET /reports/dashboard`
- `POST /reports/exports`
- `GET /reports/exports/{jobId}`
- `GET /health/live`
- `GET /health/ready`

Endpoint names and methods must be reconciled with the final domain model before implementation. Avoid duplicate or overlapping routes.

## 27. API security requirements

- Authenticate protected endpoints.
- Authorize each operation and each record.
- Validate ownership and relationships on the server.
- Apply DTO allowlists and reject unknown or unauthorized state changes.
- Rate-limit login, password reset, exports and sensitive actions.
- Validate pagination bounds and filter allowlists.
- Avoid unrestricted search endpoints.
- Use idempotency keys for payment creation and bulk operations where appropriate.
- Require reason/approval for sensitive corrections.
- Log security-relevant events without logging secrets or unnecessary personal data.

---

# PART VI — AUTHENTICATION, SECURITY AND PRIVACY DESIGN

## 28. Security baseline

Security must be implemented in the backend and database boundaries. Angular route guards are not security controls.

### 28.1 Password and account security
- BCrypt or Argon2 adaptive password hashing.
- No plaintext or reversibly encrypted passwords.
- Password reset tokens stored hashed, single-use and expiring.
- Login throttling and monitoring.
- Account activation/deactivation.
- No public self-assignment of roles.
- No public role selector during login.
- Secure session/token lifecycle and revocation.

### 28.2 Browser security
- HTTPS only in production.
- Secure, HttpOnly, SameSite cookies if cookie-based authentication is selected; implement CSRF defenses.
- If bearer tokens are selected, short-lived access tokens and carefully protected refresh tokens; do not store long-lived credentials in localStorage.
- Strict CORS allowlist.
- Content Security Policy and security headers.
- Avoid unsafe HTML rendering.
- Do not put tokens or sensitive personal information in URLs.

### 28.3 Record-level authorization
- Parent: only linked children.
- Student: own record only.
- Teacher: assigned classes/sections/subjects only.
- Accountant: finance resources only as granted.
- Receptionist: minimum admission/student data required.
- Librarian: library resources only.
- Principal/Admin: only permissions assigned to their account; privileged operations audited.

### 28.4 Financial safeguards
- Use database transactions.
- Use decimal arithmetic.
- Prevent duplicate payment submissions.
- Do not physically delete posted payments.
- Separate payment, allocation, receipt, refund and reversal records.
- Require explicit permission and reason for adjustments.
- Reconcile ledger balances.
- Do not store card CVV or raw payment credentials.

### 28.5 File security
- Private storage, not public bucket/object access.
- Validate extension, MIME type, size and file signature where feasible.
- Generate storage keys; do not trust user-supplied paths.
- Scan uploads where supported.
- Authorize every download.
- Use short-lived signed access only after server-side authorization.
- Record uploader and upload timestamp.
- Apply retention and deletion policy approved by the school.

### 28.6 Audit
Audit sensitive actions including:
- Role/permission changes.
- Student status and enrollment changes.
- Attendance corrections.
- Fee collection, concession, refund and reversal.
- Marks corrections and result publication.
- Sensitive exports and document access where justified.

Audit logs must be protected from ordinary users and must not contain passwords, tokens or full payment credentials.

---

# PART VII — DEVELOPMENT OPERATING RULES AND PROJECT FILES

## 29. Repository layout

Recommended repository root:

```text
school-management-system/
  frontend/
  backend/
  docs/
    PRD.md
  infrastructure/
  scripts/
  .gitignore
  README.md
```

The user has requested a single master PRD. Therefore, this specification is the source of truth. Do not require separate DESIGN.md, ARCHITECTURE.md, DATABASE.md, API.md, AGENTS.md, PLAN.md, SETUP.md, FEATURES.md, AUTH_SECURITY.md, MCP.md, INTEGRATIONS.md, TESTING.md or DEBUGGING.md files unless the user later explicitly asks to split them.

Keep implementation documentation inside this PRD or update this single file's relevant sections. A README may still be created for repository setup if needed by the development workflow, but it must link back to this master PRD and must not contradict it.

## 30. Development guardrails

1. Read and follow this master PRD before changing code.
2. Do not begin feature implementation until architecture, data model, API contracts and security decisions in this document are reviewed.
3. Do not invent school policies. Record unresolved questions and obtain approval.
4. Do not use frontend-only authorization.
5. Do not expose JPA entities directly through REST.
6. Do not store secrets in Git.
7. Do not run destructive database operations against production.
8. Do not use production student data in local/test environments unless approved and properly protected.
9. Do not add dependencies without documenting why they are needed.
10. Do not add microservices or infrastructure without a measured requirement.
11. Every feature must include backend validation, authorization and tests.
12. Every bug fix must include reproduction steps, root cause and regression test where feasible.
13. Preserve existing user work; review diffs before overwriting files.
14. Never claim a test, build, deployment or security check passed unless it was actually run and its result captured.
15. Report exact files changed, commands run, exit codes, test counts, known limitations and unverified assumptions.

## 31. Implementation sequence

### Stage 0 — Validate requirements
- Confirm school name/branding.
- Confirm class and section structure.
- Confirm academic calendar and policies.
- Confirm user account and parent-child model.
- Confirm fees, attendance and grading rules.
- Confirm hosting, privacy and backup expectations.

### Stage 1 — Foundation
- Create frontend/backend repositories and build configuration.
- Configure local profiles and MySQL.
- Add Flyway migrations.
- Add common API response/error handling.
- Add structured logging and correlation IDs.
- Add health checks and OpenAPI.
- Establish automated build and test pipeline.

### Stage 2 — Identity and access
- Implement users, roles and permissions.
- Implement login/logout/reset and session/token handling.
- Implement backend method/resource authorization.
- Add negative security tests for cross-user and cross-role access.

### Stage 3 — School and academic setup
- School profile.
- Academic sessions.
- Classes Nursery–XII and configurable sections.
- Subjects and teacher assignments.
- Calendar and holidays.

### Stage 4 — Student and staff
- Admission enquiries/applications.
- Student and guardian records.
- Enrollment and promotion history.
- Teacher/staff records.
- Secure document storage.

### Stage 5 — Daily operations
- Student/staff attendance.
- Attendance review/correction.
- Role-specific dashboards.

### Stage 6 — Finance
- Fee heads/structures.
- Student fee assignment and installments.
- Collections, allocations and receipts.
- Concessions, refunds and reconciliation.

### Stage 7 — Examinations
- Exam configuration.
- Marks entry and review.
- Configurable grading.
- Result publication and report cards.

### Stage 8 — Teaching and communication
- Timetable.
- Homework/submissions.
- Notices and notifications.

### Stage 9 — Optional modules
- Library.
- Transport.
- Payroll.
- External payment and communication providers.

### Stage 10 — Production readiness
- Security review and authorization matrix verification.
- Integration and end-to-end tests.
- Load/performance tests using representative data.
- Backup/restore rehearsal.
- Staging user acceptance testing.
- Production deployment and rollback rehearsal.
- Staff training and operational handover.

---

# PART VIII — SETUP, INTEGRATIONS, TESTING AND SUPPORT

## 32. Local development setup requirements

Exact version numbers should be selected at implementation time based on supported stable releases and compatibility.

Required tools:
- Supported JDK (LTS version selected for the project).
- Maven wrapper committed to the repository.
- Node.js LTS and Angular CLI compatible with the chosen Angular version.
- MySQL supported release.
- Git.
- IDE such as IntelliJ IDEA or Eclipse.
- Postman or equivalent API client.
- Docker optional for local MySQL/Testcontainers; not mandatory if the developer uses a local MySQL service.

Local configuration:
- Keep secrets in untracked environment files or a secret manager.
- Provide `.env.example` or documented environment variables with placeholders only.
- Separate `local`, `test`, `staging` and `production` profiles.
- Use Flyway migrations to create/update schema.
- Never point local tests to the production database.
- Provide synthetic seed data for at least 2,000 students for performance/UI testing; do not use real student information.

## 33. Integration strategy

Integrations are optional and must be isolated behind interfaces/adapters.

Potential integrations:
- Email provider for password reset and notices.
- SMS provider for critical alerts/OTP only if required.
- WhatsApp Business provider subject to consent, templates, policy and cost.
- Payment gateway only after provider, merchant onboarding, webhook verification, refund and reconciliation requirements are approved.
- Private object storage for student/staff documents and generated reports.
- PDF generation for receipts and report cards.
- Excel/CSV import/export.

Integration rules:
- Never trust a browser redirect as proof of payment.
- Verify provider webhooks server-side and protect against replay.
- Use retries only for idempotent operations.
- Record provider reference IDs and outcomes.
- Handle timeouts and provider outages visibly.
- Do not hard-code provider secrets.
- Keep provider-specific code out of business services.

## 34. Testing strategy

### 34.1 Backend
- Unit tests for domain rules and services.
- Repository tests for constraints and queries.
- Spring Boot integration tests.
- Security tests for every role and record boundary.
- Payment idempotency and concurrent submission tests.
- Attendance duplicate/correction tests.
- Marks validation and result publication tests.
- Migration tests from an empty database.

### 34.2 Frontend
- Component and service tests.
- Form validation tests.
- Role-aware navigation tests.
- Loading/error/empty state tests.
- Responsive checks for critical screens.
- Accessibility checks for keyboard and focus behavior.

### 34.3 End-to-end
Must cover at minimum:
1. Admin creates academic session and class/section setup.
2. Receptionist creates application; authorized admin approves and enrolls student.
3. Parent account sees only linked child.
4. Teacher marks attendance for assigned class only.
5. Accountant records fee payment and receipt; duplicate request is safely rejected/handled.
6. Teacher enters marks for assigned subject; reviewer publishes results.
7. Student/parent sees results only after publication.
8. Unauthorized user cannot access student documents or finance APIs.

### 34.4 Performance testing
Use synthetic data representing at least:
- 2,000+ students.
- Multiple academic sessions.
- Nursery through Class XII.
- Multiple sections per class.
- Attendance history.
- Fee transactions and examination records.
- Expected concurrent staff/parent/student usage, to be confirmed with school.

Measure:
- Student search/list latency.
- Attendance roster load and submission.
- Fee ledger and collection.
- Dashboard aggregate queries.
- Report/export generation.
- Database query plans and connection pool behavior.

Do not claim performance targets are met without repeatable test evidence.

## 35. Debugging and incident handling

For each issue record:
- Issue ID and date.
- Environment and build/version.
- Exact reproduction steps.
- Expected vs actual behavior.
- Relevant request/correlation ID.
- Sanitized logs and error response.
- Root cause.
- Files/configuration changed.
- Regression test added.
- Commands run and exit codes.
- Remaining risk or limitation.

Never paste passwords, tokens, full student records or production secrets into issue reports.

For production incidents:
1. Protect student and financial data.
2. Assess scope and severity.
3. Preserve sanitized logs/audit evidence.
4. Stop unsafe retries or duplicate processing.
5. Restore service using an approved rollback/recovery plan.
6. Reconcile any uncertain financial/attendance/result operations.
7. Add regression coverage and document the resolution.

---

# PART IX — ACCEPTANCE, OPEN DECISIONS AND CHANGE CONTROL

## 36. Overall release acceptance checklist

### Product
- [ ] Single-school operation configured.
- [ ] CBSE school from Nursery to XII represented.
- [ ] Single-shift timetable and attendance calendar configured.
- [ ] All required roles and portals implemented.
- [ ] School policies are configurable where they vary.

### Security
- [ ] Backend authorization verified for every protected module.
- [ ] Parent-child access and teacher assignment scoping tested.
- [ ] Finance and result permissions tested.
- [ ] Private file access tested.
- [ ] Secrets, logs, CORS, CSRF/session strategy reviewed.
- [ ] Audit trail exists for sensitive actions.

### Data
- [ ] Flyway migrations work from an empty database.
- [ ] Foreign keys and uniqueness constraints verified.
- [ ] Financial values use exact decimal arithmetic.
- [ ] Historical records are preserved.
- [ ] Backup and restore are verified.

### Operations
- [ ] Admission, attendance, fee collection and result workflows pass end-to-end tests.
- [ ] Duplicate financial submissions are handled safely.
- [ ] Reports and exports are permission-protected.
- [ ] Responsive layouts are verified.
- [ ] Performance is tested with representative 2,000+ student data.
- [ ] Deployment and rollback procedures are rehearsed.

## 37. Open decisions requiring school confirmation

Do not guess these details:
1. Official school name, logo, brand colors and affiliation details.
2. Exact class naming and section structure.
3. Academic session dates and school calendar.
4. Period timings, breaks and weekly working days.
5. Attendance correction and late/leave policies.
6. Fee heads, due dates, late fees, installment rules, concession approvals and refund policy.
7. Payment modes and online gateway requirement.
8. CBSE assessment components, grading rules, report card format and result approval.
9. Parent account model and multiple-guardian access rules.
10. Student login policy by grade.
11. Hindi UI requirement.
12. Existing data import format and migration scope.
13. Hosting provider, domain, backup retention, RPO and RTO.
14. Email/SMS/WhatsApp provider and budget.
15. Required reports and export formats.

## 38. Change control

This single PRD is the authoritative product, design and technical baseline.

Any proposed change must record:
- Business reason.
- Affected user roles and modules.
- Data model/API impact.
- Security/privacy impact.
- Performance/operational impact.
- Priority and acceptance criteria.
- Stakeholder approval.

Do not silently change financial rules, grading rules, attendance policies, data retention or role permissions.

## 39. Single-document policy

The user explicitly requested one complete PRD containing the entire project specification. This file supersedes separate PRD, DESIGN, ARCHITECTURE, DATABASE, API, AGENTS, PLAN, SETUP, FEATURES, AUTH_SECURITY, MCP, INTEGRATIONS, TESTING and DEBUGGING documents.

Maintain all future approved changes in this master PRD under the relevant section. Do not create separate planning/specification files unless the user explicitly requests them. A short repository README may exist for basic developer entry points, but this master PRD remains the source of truth.

---

# PART X — FINAL TECHNOLOGY STACK & IMPLEMENTATION ARCHITECTURE

**Version:** 2.1 — Technology decisions consolidated from the stack-selection session  
**Status:** Selected baseline with clearly marked recommended defaults and deployment items requiring cost/compatibility validation  
**Date:** 15 November 2026

> Decision labels: **Selected** means explicitly chosen during the stack-selection conversation. **Recommended default** means proposed to complete the stack without another round of questions; it is not represented as a separately confirmed user choice. **Pending validation** means verify provider compatibility, pricing, data residency, operational skill and school approval before production commitment.

## 40. Technology decision register

### 40.1 Frontend — Angular

| Area | Technology / decision | Status | Implementation notes |
|---|---|---|---|
| Framework | Angular | Selected | Responsive web application; standalone component architecture |
| UI library | Angular Material | Selected | Consistent, accessible enterprise UI |
| Styling | SCSS | Selected | Theme variables/design tokens; avoid scattered hard-coded values |
| State | Angular Signals | Selected | Local and view state; RxJS for async streams |
| Forms | Angular Reactive Forms | Selected | Typed forms and custom validators |
| HTTP | Angular HttpClient + RxJS | Selected | Central API service, interceptors and cancellation/error handling |
| Architecture | Standalone Components | Selected | Feature-oriented, lazy-loaded routes |
| Routing | Angular Router | Selected | Route-level lazy loading |
| Auth integration | Supabase Auth SDK session management | Selected | Frontend session only; backend verifies access tokens |
| Route protection | Route Guards + HTTP Interceptors | Selected | UX protection, not the security boundary |
| Authorization UI | Custom RBAC Permission Service + structural directives | Selected | Hide/disable unavailable actions; backend always enforces permissions |
| Tables | Angular Material Table, MatPaginator, MatSort | Selected | Server-side pagination, sorting and filtering for large records |
| Charts | Apache ECharts | Selected | Dashboard and analytics visualizations |
| Calendar | FullCalendar | Selected | Timetable, events and scheduling; validate license for selected features |
| Rich text | CKEditor 5 | Selected | Sanitize and validate content on backend; review licensing for deployment model |
| Uploads | HttpClient + custom upload component | Selected | Progress, size/type validation and safe retry behavior |
| UI notifications | Material Snackbar + custom notification center | Selected | Actionable, accessible status messages |
| Unit tests | Jest | Selected | Component/service tests |
| E2E tests | Playwright | Selected | Critical role-based workflows |
| Lint/format | ESLint + Prettier | Selected | CI quality gates |
| Package manager | npm | Selected | Lockfile committed |
| i18n | Transloco | Selected | Runtime English/Hindi switching; translations externalized |
| Performance | Lazy loading + OnPush + virtual scrolling | Selected | Measure before applying virtual scroll to every list |
| Data services | RxJS + Signals + custom data services | Selected | Avoid duplicate caches and uncontrolled subscriptions |
| Offline | PWA + Service Worker + IndexedDB | Selected | Cache only safe, explicitly selected data; never treat offline writes as confirmed for finance/results |
| Theme | Custom Angular Material theme + design tokens | Selected | School branding and contrast/accessibility tokens |
| Icons | Angular Material Icons | Selected | Consistent icon system |
| Animation | Angular Animations + CSS/SCSS | Selected | Respect reduced-motion preference |
| Date utilities | date-fns | Selected | Persist instants consistently; display in school timezone Asia/Kolkata |
| Accessibility | Angular CDK A11y + axe-core | Selected | Keyboard, focus, labels, contrast and automated checks |
| Frontend security checks | OWASP ZAP + npm audit | Selected | Include dependency and runtime scanning in release process |
| Build optimization | Angular CLI optimizer + esbuild | Selected | Production build budgets and bundle analysis |
| Configuration | Angular environment files + runtime configuration | Selected | No private keys or privileged credentials in browser bundle |
| Documentation | TypeScript TSDoc | Selected | Document public APIs and complex domain behavior |

### 40.2 Backend — Java and Spring Boot

| Area | Technology / decision | Status | Implementation notes |
|---|---|---|---|
| Java | Java 21 LTS | Selected | Standardize local, CI and production runtime |
| Framework | Spring Boot | Selected | REST API and application runtime |
| Architecture | Modular monolith | Selected | One deployable backend with strong module boundaries; no premature microservices |
| API style | REST API | Selected | Version prefix `/api/v1/` |
| Persistence | Spring Data JPA + Hibernate | Selected | Do not expose persistence entities directly in API |
| Database | MySQL 8.x | Selected | Primary system of record for school business data |
| Migrations | Flyway | Selected | Versioned, reviewed schema changes; no ad-hoc production schema edits |
| Security | Spring Security | Selected | JWT resource-server validation and method/resource authorization |
| Validation | Jakarta Bean Validation + Hibernate Validator | Selected | Validate all external input server-side |
| API docs | Springdoc OpenAPI + Swagger UI | Selected | Publish only appropriate docs in production |
| Build | Maven | Selected | Reproducible dependency/build configuration |
| Tests | JUnit 5 + Mockito + Spring Boot Test | Selected | Add Testcontainers for realistic MySQL/Redis integration tests where practical |
| Logging | SLF4J + Logback + structured JSON + MDC | Selected | Request/correlation ID, actor reference, route, latency and status; redact sensitive data |
| Mapping | MapStruct | Selected | Explicit DTO/entity mappings |
| Scheduling | Spring Scheduling (`@Scheduled`) | Selected | Jobs must be idempotent and observable; use distributed coordination if multiple replicas are deployed |
| Cache | Redis + Spring Data Redis | Selected | Cache/reference data and coordination; MySQL remains authoritative |
| Cache API | Spring Cache + RedisTemplate combination | Selected | Spring Cache for ordinary cached reads; RedisTemplate for advanced operations, locks and custom structures |
| Storage | Supabase Storage | Selected | Private buckets; backend-authorized short-lived signed URLs or controlled upload/download flows |
| Push notifications | Firebase Cloud Messaging (FCM) | Selected | Do not put confidential student details in push payloads |
| Payments | Cashfree Payments | Selected | Backend creates orders, verifies signatures/webhooks and reconciles payment state |
| PDF/reporting | JasperReports | Selected | Server-side permission-checked reports and receipts |
| Excel | Apache POI | Selected | Validate templates, rows and values; provide import error reports |
| QR/barcodes | ZXing | Selected | Encode opaque identifiers/tokens, never sensitive student details |
| Rate limiting | Bucket4j + Redis | Selected | Per-user/IP/route policies; do not rely on frontend throttling |
| CI/CD | GitHub Actions | Selected | Build, tests, scans and controlled deployment gates |
| Containers | Docker + Docker Compose | Selected | Local development and deployment packaging; managed data services need not be self-hosted in containers |
| Backups | Automated MySQL backups + PITR | Selected | Requires compatible managed DB/backup plan, binary log retention, encrypted offsite copies and restore drills |
| Connection pool | HikariCP | Selected | Pool sizing based on DB limits and measured concurrency |
| DB performance | MySQL Performance Schema + slow query log | Selected | Review query plans and indexes with representative data |
| Audit | Spring Data JPA Auditing + custom audit table | Selected | Record actor, action, target and approved before/after changes; protect audit trail |
| API response | Custom standard response wrapper | Selected | `success`, `message`, `data`, `errors`, `timestamp`, `requestId`; use correct HTTP status codes |
| CORS | Spring Security CORS configuration | Selected | Explicit trusted production origins; no wildcard with credentials |
| Exceptions | Global `@RestControllerAdvice` | Selected | Stable error codes and safe messages; never leak stack traces to clients |
| Backend docs | JavaDoc | Selected | Document public services and non-obvious business rules |
| Configuration | Spring Profiles + environment variables | Selected | Separate dev/staging/prod; secrets via secret manager/CI secrets, not source control |
| Transactions | Declarative + programmatic transactions | Selected | `@Transactional` by default; programmatic orchestration where needed; idempotent payment webhook handling |
| API logging | Structured logging + centralized logging | Recommended default | Start with JSON Logback/MDC; ELK can be added when operations justify its cost and maintenance |

### 40.3 Identity, database, cache and file boundaries

| Concern | System of responsibility | Rules |
|---|---|---|
| User identity and login | Supabase Auth | Handles authentication and session lifecycle; email verification/reset according to configured policy |
| API authorization | Spring Security in Spring Boot | Validate JWT signature, issuer, audience and expiry; map trusted claims to internal user/role records; enforce record-level access |
| School business records | MySQL 8.x | Students, guardians, staff, enrollments, attendance, fees, exams, results, audit and operational records live here |
| Cache and coordination | Redis | Derived/cache/temporary state only; never the authoritative record for payments, marks or attendance |
| Documents and media | Supabase Storage | Private buckets; metadata and ownership references stored in MySQL; access controlled by backend |
| Push delivery | Firebase Cloud Messaging | Send minimal, non-sensitive notification payloads; user opens authenticated app to view details |
| Payment processing | Cashfree + Spring Boot + MySQL | Frontend never declares a payment successful; verify provider callbacks/webhooks server-side and reconcile |

**Critical integration rules**

1. Angular obtains a Supabase Auth access token and sends it as a bearer token to Spring Boot.
2. Spring Security validates the token cryptographically and validates issuer, audience, expiry and expected signing configuration. Do not merely decode a JWT or trust user-supplied role claims.
3. Maintain an internal user profile and role/permission model in MySQL. Define a secure identity mapping between Supabase user ID and internal user ID.
4. The backend is the sole authority for student/guardian relationships, teacher scope, financial operations, attendance corrections and result publication.
5. Supabase service-role credentials must exist only in a protected server environment when truly required; never embed them in Angular, mobile code, logs or public repositories.
6. Redis cache invalidation must be explicit after relevant MySQL transactions commit. Avoid caching sensitive records unless there is a documented security and invalidation design.
7. Use idempotency keys and unique provider references for payment order creation, webhook handling and reconciliation.
8. Supabase Storage policies and backend authorization must be tested together. Signed URLs should be short-lived and scoped to a single authorized object/action.

### 40.4 Email, SMS and communication providers

| Use case | Decision | Status / rule |
|---|---|---|
| Supabase authentication emails | Supabase Auth email templates + configured SMTP | Selected approach; SMTP provider and domain authentication must be configured |
| Frontend contact/inquiry forms | EmailJS | Optional selected use; public client identifiers are not secrets; restrict templates/domains and rate-limit abuse |
| Backend transactional emails | Resend as recommended provider | Recommended default, not yet explicitly confirmed; use Spring Boot integration and server-side API key |
| SMS/OTP | Skip in current phase | Explicitly deferred; do not make SMS OTP a launch dependency unless school approves |
| Push | FCM | Selected; keep payloads free of confidential student information |
| WhatsApp | Not selected | Future integration only after provider, consent, templates and budget are approved |

**Important:** EmailJS is not the backend transactional mail system for fee receipts, confidential student notices or other trusted school events. Those events must originate from Spring Boot after the business transaction is committed. Supabase Auth email delivery is separate from application-generated transactional email.

### 40.5 Hosting, deployment and operations

The stack-selection discussion did not establish a fully costed hosting commitment. The following is a **recommended deployment baseline**, not a final vendor lock-in.

| Layer | Recommended option | Status / validation |
|---|---|---|
| Angular hosting | Vercel static hosting or equivalent CDN-backed static hosting | Recommended default; validate custom domain, build configuration, SPA fallback and school data/privacy needs |
| DNS/CDN/WAF | Cloudflare | Recommended default; configure DNS, TLS, WAF/rate limits and cache rules carefully |
| Spring Boot runtime | AWS EC2 in Mumbai region with Docker + Nginx, or managed container service | Recommended candidate; compare operational burden and monthly cost before commitment |
| MySQL | Managed MySQL service with automated backups and PITR (e.g. AWS RDS MySQL) | Preferred for production reliability; confirm region, version, backup retention, recovery objectives and cost |
| Redis | Managed Redis-compatible service (e.g. ElastiCache) or secured managed alternative | Validate network isolation, persistence requirements, TLS and cost |
| File storage | Supabase Storage | Selected; confirm region, quotas, egress, backup/export and data processing terms |
| CI/CD | GitHub Actions | Selected; protect deployment environments and secrets; require approval for production deploys |
| Containers | Docker + Docker Compose | Selected; Compose suitable for local/simple deployments; production orchestration depends on scale and operational needs |
| Metrics/health | Spring Boot Actuator + Prometheus + Grafana | Recommended default; secure management endpoints and restrict access |
| Error tracking | Sentry | Recommended default; scrub personal data and tokens before event capture |
| Central logs | ELK Stack | Recommended optional centralization; begin with structured logs and add ELK after sizing storage/maintenance |
| Security scanning | OWASP Dependency-Check, Trivy, npm audit, OWASP ZAP | Recommended default set; pin versions and review findings rather than blindly auto-upgrading |
| Backup/recovery | Encrypted automated backups + PITR + offsite copy + restore drills | Selected principle; define retention, RPO/RTO and recovery ownership with school |

**Deployment decision gate:** Before selecting paid plans, prepare a monthly cost estimate for expected users, storage, database size, backups, email, file downloads, logs, monitoring and peak traffic. Do not deploy production student data until region, access controls, data-processing terms, backup and incident response have been reviewed.

### 40.6 Security and operational baselines

- Enforce HTTPS for all production traffic and secure service-to-service/database connections.
- Store secrets in environment-specific secret storage; rotate credentials and restrict access by least privilege.
- Use private networking for MySQL and Redis; never expose database/cache ports publicly.
- Apply RBAC plus record-level authorization for parent-child, teacher-class/subject and staff responsibilities.
- Apply CSRF/session protections appropriate to the chosen bearer-token storage and browser architecture; document the final token storage decision before implementation.
- Set strict CORS allowlists, security headers, content security policy and upload restrictions.
- Validate uploaded file type by content where possible, size limits, malware scanning strategy and private storage access.
- Mask personal and financial data in logs, monitoring traces, exports and support tooling.
- Audit high-risk actions: fee changes, receipts, refunds, attendance corrections, marks changes, result publication, role changes and data exports.
- Define retention/deletion policies for student records, audit events, backups and uploaded documents with school/legal stakeholders.
- Test restore procedures, not merely backup creation. Record restore time and data-loss window.
- Use staged releases, health checks, rollback procedures and production deployment approvals.

### 40.7 Architecture overview

```mermaid
flowchart TB
  U[Admin / Principal / Staff / Teacher / Parent / Student] --> FE[Angular Web App\nAngular Material + SCSS]
  FE --> SA[Supabase Auth\nLogin / Session / JWT]
  FE -->|HTTPS + Bearer JWT| API[Spring Boot REST API\nJava 21 / Spring Security]
  API --> DB[(MySQL 8.x\nSystem of Record)]
  API <--> R[(Redis\nCache / Rate Limit / Coordination)]
  API --> ST[Supabase Storage\nPrivate Files]
  API --> PAY[Cashfree Payments]
  PAY -->|Signed Webhooks| API
  API --> MAIL[SMTP / Resend\nTransactional Email]
  API --> FCM[Firebase Cloud Messaging]
  FE --> FCM
  API --> OBS[Logs / Metrics / Sentry]
  FE --> OBS
  CI[GitHub Actions] --> DEP[Docker Deployment]
  DEP --> API
  FE --> HOST[Static Hosting / CDN]
```

### 40.8 Repository layout baseline

```text
school-management-system/
├── frontend/                    # Angular application
│   ├── src/app/core/            # Auth, guards, interceptors, API, layout
│   ├── src/app/shared/          # Reusable components, pipes, directives
│   ├── src/app/features/        # Feature areas, lazy-loaded
│   ├── src/assets/i18n/         # Transloco language files
│   └── src/environments/        # Public environment/runtime config only
├── backend/                     # Spring Boot application
│   ├── src/main/java/.../modules/
│   │   ├── auth/
│   │   ├── school/
│   │   ├── academics/
│   │   ├── admissions/
│   │   ├── students/
│   │   ├── guardians/
│   │   ├── staff/
│   │   ├── attendance/
│   │   ├── fees/
│   │   ├── examinations/
│   │   ├── timetable/
│   │   ├── homework/
│   │   ├── library/
│   │   ├── transport/
│   │   ├── notifications/
│   │   ├── reports/
│   │   ├── audit/
│   │   └── shared/
│   └── src/main/resources/db/migration/
├── infrastructure/              # Docker, proxy, deployment templates
├── scripts/                      # Safe developer/ops scripts
├── docs/                         # Supporting operational notes only
├── PRD.md                        # This authoritative master specification
├── docker-compose.yml            # Local development services
└── README.md                     # Setup entry point linking to PRD.md
```

### 40.9 Backend module boundaries

Each feature module should own its controller/API boundary, application services, DTOs, domain rules and persistence adapters/repositories. Cross-module calls should use explicit service interfaces or application events within the same process; avoid circular dependencies and direct repository access across modules. Shared code should contain genuinely cross-cutting concerns only, not become a dumping ground.

### 40.10 Environment matrix

| Concern | Local development | Staging | Production |
|---|---|---|---|
| Angular | Local dev server | Staging domain/build | Production domain/CDN |
| Spring profiles | `dev` | `staging` | `prod` |
| MySQL | Local Docker or isolated dev DB | Separate staging DB | Managed production DB |
| Redis | Local Docker | Separate staging instance | Private managed Redis |
| Supabase | Dedicated dev project | Separate staging project | Production project |
| Storage | Non-production bucket | Staging private bucket | Production private bucket |
| Payments | Cashfree sandbox | Sandbox/pre-production | Live only after approval |
| Email | Test inbox/sandbox | Restricted recipients | Verified domain/provider |
| Secrets | Local ignored env file | CI secret store | Secret manager/CI protected secrets |
| Data | Synthetic/test data | Synthetic or masked data | Authorized real school data |

Never reuse production credentials or real student data in local development. Do not point local/test builds at production services by default.

### 40.11 Final implementation gates and unresolved confirmations

Technology choices are not a substitute for school policy decisions. Before the corresponding module is implemented, obtain confirmation for:

1. Official school name, branding and affiliation details.
2. Exact class/section structure and academic session dates.
3. School calendar, working days, period timings and holidays.
4. Attendance marking, correction, leave and late-arrival rules.
5. Fee heads, due dates, installments, concessions, late fees, refunds and receipt format.
6. Cashfree live account/KYC, payment modes, settlement/reconciliation and refund approval process.
7. CBSE assessment configuration, subject-wise grading, report-card layouts and result approval.
8. Parent/guardian account linking, shared guardians and student login policy.
9. Hindi/English launch requirement and translation review ownership.
10. Existing data import templates, migration scope and data-cleanup ownership.
11. Hosting provider, region, domain, monthly budget, backup retention, RPO and RTO.
12. SMTP/transactional email provider confirmation; Resend remains a recommendation until approved.
13. SMS/OTP is deferred; confirm whether it is needed after initial launch.
14. Required reports, export permissions and retention policies.
15. CKEditor 5 and FullCalendar licensing/features review for the selected deployment model.
16. Token storage/session strategy, CSP and CSRF design review before production authentication rollout.

### 40.12 What “complete stack” means

This technology baseline is complete enough to begin detailed implementation planning and foundation setup. It does **not** mean the system is already built, security-certified, load-tested, deployed or approved for live student data. Each module must still satisfy its acceptance criteria, tests, security review, migration checks and operational readiness gates in this PRD.

---

# DOCUMENT CHANGE LOG

| Version | Date | Change |
|---|---|---|
| 2.0 | 15 Nov 2026 | Consolidated master PRD baseline |
| 2.1 | 15 Nov 2026 | Added selected 90-step technology stack, integration boundaries, deployment recommendations, security/operations baseline and final decision gates |
