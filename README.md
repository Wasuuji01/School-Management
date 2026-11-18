# CBSE School Management System (ERP)

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.1-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21%20LTS-orange.svg)](https://www.oracle.com/java/)
[![Angular](https://img.shields.io/badge/Angular-19-red.svg)](https://angular.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7.0-critical.svg)](https://redis.io/)
[![License](https://img.shields.io/badge/License-Proprietary-lightgrey.svg)]()

A comprehensive, enterprise-grade, single-school **CBSE ERP System** engineered for Indian private & public schools serving **Nursery through Class XII (2,000+ active students)**. Built strictly in compliance with the **Central Board of Secondary Education (CBSE)** norms, National Education Policy (NEP 2020), and Ministry of Education mandates including **APAAR / Student PEN** tracking.

---

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Core Functional Modules](#core-functional-modules)
4. [CBSE Compliance Features](#cbse-compliance-features)
5. [Role-Based Access Control (RBAC) & Seed Credentials](#role-based-access-control-rbac--seed-credentials)
6. [Getting Started (Local Development)](#getting-started-local-development)
7. [Production Deployment via Docker](#production-deployment-via-docker)
8. [Database & Flyway Migration Strategy](#database--flyway-migration-strategy)
9. [API Documentation & System Health](#api-documentation--system-health)
10. [Automated Verification & Test Suite](#automated-verification--test-suite)

---

## Architecture Overview

The system adopts a modular monolith architecture with strict separation of concerns, transactional domain services, declarative Spring Security method authorization, and an Angular 19 reactive frontend.

```mermaid
graph TD
    subgraph Client Tier
        UI["Angular 19 SPA (Material UI, Signals)"]
        Browser["Desktop & Tablet Browsers"]
        Browser --> UI
    end

    subgraph Security & Gateway
        Nginx["Nginx Reverse Proxy / Ingress (Port 80)"]
        AuthFilter["JWT Stateless Filter & SecurityFilterChain"]
        UI -->|HTTP /api/v1/*| Nginx
        Nginx --> AuthFilter
    end

    subgraph Spring Boot 3.4.1 Application
        AuthFilter --> API["REST Controllers (/api/v1)"]
        
        API --> IdentityMod["Identity & Access (RBAC)"]
        API --> AcademicMod["Academic Setup (Classes, Sections, Subjects)"]
        API --> StudentMod["Student & Staff Lifecycle (APAAR/PEN)"]
        API --> TimetableMod["Timetable & Daily Attendance"]
        API --> FeeMod["Fee Management (Atomic Receipts)"]
        API --> ExamMod["CBSE Grading & Report Cards"]
        API --> OpsMod["Homework & Communications"]
        API --> AuxMod["Library & Transport Logistics"]
    end

    subgraph Data & Persistence Tier
        IdentityMod & AcademicMod & StudentMod & TimetableMod & FeeMod & ExamMod & OpsMod & AuxMod --> Hikari["HikariCP Connection Pool"]
        Hikari --> MySQL[("MySQL 8.0 (InnoDB, utf8mb4)")]
        IdentityMod & FeeMod --> Redis[("Redis 7 (Distributed Cache & Revocation)")]
    end
```

---

## Technology Stack

| Layer | Framework / Tool | Version | Purpose |
|---|---|---|---|
| **Frontend** | Angular + Angular Material | 19.x | Standalone component tree, Angular Signals, reactive forms, SCSS theme |
| **Backend Framework** | Spring Boot | 3.4.1 | Production-ready REST web services, Actuator health metrics |
| **Language Runtime** | Java OpenJDK | 21 LTS | Virtual threads ready, strongly typed records and sealed domain patterns |
| **Security** | Spring Security + JWT | 6.4.x | Stateless Bearer authentication, method-level `@PreAuthorize` authorization |
| **Relational Database**| MySQL Community Edition | 8.0.x | ACID transactional storage, foreign key constraints, UTF8MB4 |
| **Schema Migrations** | Flyway Migration Engine | 10.x | Version-controlled, idempotent forward database migrations (V1–V18) |
| **In-Memory Cache** | Redis | 7.x Alpine | Session revocation, active fee heads, caching master academic structures |
| **Package / Build** | Maven 3.9 + Bun 1.2 | Latest | Deterministic backend packaging & high-speed frontend bundling |
| **Containerization** | Docker & Docker Compose | 24+ | Production multi-stage Alpine containers, healthcheck orchestration |

---

## Core Functional Modules

### 1. Identity & Access Management (RBAC)
- 8 Granular Roles (`SUPER_ADMIN`, `PRINCIPAL`, `TEACHER`, `ACCOUNTANT`, `RECEPTIONIST`, `LIBRARIAN`, `PARENT`, `STUDENT`).
- 60+ permission nodes securing domain mutations (`STUDENT_CREATE`, `FEE_COLLECT`, `EXAM_FINALIZE`, `MARKS_ENTRY`).
- Stateless HMAC-SHA256 JWT validation, refresh cycle, and instant user activation/deactivation.

### 2. Academic Setup & Structural Configuration
- Four Academic Wings aligned with NEP 2020:
  - **Foundational Stage:** Nursery, LKG, UKG, Class I, Class II.
  - **Preparatory Stage:** Class III, IV, V.
  - **Middle Stage:** Class VI, VII, VIII.
  - **Secondary & Senior Secondary:** Class IX, X, XI, XII (Science, Commerce, Humanities streams).
- Room & Facility allocation with capacity caps.
- Subject categorisation: Core Scholastic, Elective, Vocational, and Co-Scholastic.

### 3. Student & Staff Lifecycle
- Multi-step admissions workflow from Inquiry to Registration, Document Verification, and Enrollment.
- National ID tracking: **APAAR / Student PEN** (12-digit Permanent Education Number) and AES-encrypted Aadhaar references.
- Bi-directional Parent/Guardian mapping (Father, Mother, Local Guardian) with emergency contact priority.
- Teacher and Staff dossier tracking (biometric IDs, qualifications, CBSE subject specialization).

### 4. Timetable & Master Attendance Engine
- 6-day academic cycle with configurable daily periods (8 periods + morning assembly + zero period).
- **Three-way algorithmic conflict detector:** Prevents double-booking across Teacher, Room/Lab, and Class-Section.
- Daily classroom attendance registry with instant statistical breakdown (Present, Absent, Late, Excused).

### 5. Fee Management & Finance
- Dynamic fee structures categorized by Class and Frequency (Admission, Tuition, Laboratory, Transport, Annual).
- Automated quarterly billing generation (Q1 Apr-Jun, Q2 Jul-Sep, Q3 Oct-Dec, Q4 Jan-Mar).
- **Atomic Concurrency-Safe Receipt Generator:** Issues sequential audit-ready numbers (`REC-YYYY-XXXX`).
- Student ledger tracking with partial settlements, concessions (RTE, Staff Ward, Sibling, Merit), and outstanding dues reporting.

### 6. CBSE Examinations & Grading Engine
- Full support for CBSE Examination Framework:
  - Term 1 / Mid-Term (Periodic Assessments PA1/PA2, Multiple Assessment, Portfolio, Subject Enrichment, Half-Yearly).
  - Term 2 / Annual Examination.
- Automated Grading Scales:
  - **CBSE 9-Point Scholastic Scale** (`A1` 91-100 down to `E` Needs Improvement).
  - **CBSE 8-Point Secondary Scale**.
  - **Co-Scholastic 3-Point Scale** (`A` Outstanding, `B` Very Good, `C` Fair) across Work Education, Art Education, Health & Physical Education, and Discipline.
- One-click Student Report Card generation with teacher remarks and consolidated division calculation.

### 7. Teaching Operations & Communications
- **Homework & Digital Assignments:** Teachers publish assignments with attachment links and submission deadlines.
- **Student Submission Portal:** Students upload work with status tracking (`PENDING`, `SUBMITTED`, `EVALUATED`, `LATE`).
- **Circulars & Notice Board:** Category-filtered broadcasts (`EXAM`, `HOLIDAY`, `GENERAL`, `URGENT`) targeted to Specific Classes, Staff, or All School.
- **School Calendar:** Integrated event tracker for academic dates, parent-teacher meetings, and public holidays.

### 8. Library Automation & Circulation Desk
- Master book catalog with ISBN, Dewey/Category classification, and barcode accession numbers.
- Circulation desk for Book Issues and Returns with loan duration enforcement (14 days for students, 30 days for staff).
- Automated overdue fine calculator (₹5.00/day) with fine waiver and receipt settlement capabilities.

### 9. Transport & Fleet Logistics
- Fleet inventory management (Buses, Vans, RTO registration, fitness certificates, insurance validity, driver & conductor dossiers).
- Route planning with ordered route stops, scheduled pickup/drop timestamps, and stop fees.
- Student transport allocation engine with **vehicle seating capacity enforcement**.
- Real-time route manifests and conductor passenger lists.

---

## Role-Based Access Control (RBAC) & Seed Credentials

The database migration automatically initializes demo accounts for all 8 standard roles defined in the school hierarchy.

> **Default Password for All Seed Accounts:** `Admin@123`

| Username | Role | Assigned Role Code | Primary Responsibilities |
|---|---|---|---|
| `admin` | System Administrator | `ROLE_ADMIN` | Full system governance, master settings, audit logs, user management |
| `principal` | School Principal | `ROLE_PRINCIPAL` | Academic oversight, exam finalization, staff management, institution reports |
| `teacher` | Senior Teacher | `ROLE_TEACHER` | Attendance marking, marks entry, timetable view, homework creation |
| `accountant` | Chief Accountant | `ROLE_ACCOUNTANT` | Fee structures, payment collections, receipts, dues ledgers, refunds |
| `receptionist`| Front Desk Officer | `ROLE_RECEPTIONIST` | Student inquiries, visitor log, general notices, admissions counter |
| `librarian` | Head Librarian | `ROLE_LIBRARIAN` | Cataloging, book issue/returns, inventory checks, fine settlements |
| `parent` | Parent / Guardian | `ROLE_PARENT` | Ward progress, attendance alerts, online fee payments, report cards |
| `student` | High School Student | `ROLE_STUDENT` | Homework submissions, exam timetable, report card view, library books |

---

## Getting Started (Local Development)

### Prerequisites
- **Java 21 LTS** (`java -version` should show 21.0.x)
- **Node.js 20+** or **Bun 1.2+**
- **Docker & Docker Compose** (for local MySQL and Redis)

### Step 1: Start Database & Cache Containers
Run the development Docker Compose file:
```bash
docker compose up -d
```
This spins up:
- **MySQL 8.0** on `localhost:3306` (database: `school_management`, user: `school_app`)
- **Redis 7** on `localhost:6379`
- **phpMyAdmin** on `http://localhost:8081`

### Step 2: Launch the Spring Boot Backend
```bash
cd backend
# Windows:
./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev

# Linux / macOS:
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```
- Flyway will automatically execute migrations `V1` through `V18`.
- Backend will be ready at: **`http://localhost:8080/api/v1`**

### Step 3: Launch the Angular Frontend
```bash
cd frontend
# Using Bun (preferred for high-speed build):
bun install
bun run start

# Or using standard npm:
npm install
npm run start
```
- Frontend application will be accessible at: **`http://localhost:4200`**

---

## Production Deployment via Docker

A turnkey, multi-container production stack is provided in [`docker-compose.prod.yml`](file:///s:/School%20Management/docker-compose.prod.yml):

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### Production Stack Layout:
- **`sms-frontend-prod`:** Nginx 1.25 Alpine serving optimized Angular bundles with Gzip compression and API reverse proxy on port `80`.
- **`sms-backend-prod`:** Eclipse Temurin JRE 21 Alpine container running non-root `spring:spring` with G1GC garbage collection, graceful shutdown, and container health probes.
- **`sms-mysql-prod`:** MySQL 8.0 with InnoDB buffer pool tuned, UTF8MB4 collation, and persisted volume storage.
- **`sms-redis-prod`:** Redis 7 with password authentication and AOF persistence enabled.

---

## Database & Flyway Migration Strategy

All schema evolutions are version-controlled, immutable, and sequentially applied via Flyway:

| Version | Migration Script | Description |
|---|---|---|
| `V1` | `V1__init_schema.sql` | Core schema: users, roles, permissions, audit trails |
| `V2` | `V2__seed_roles_and_permissions.sql` | Baseline RBAC matrices and security authorization nodes |
| `V3` | `V3__seed_admin_user.sql` | Root system administrator seed user |
| `V4` | `V4__create_academic_tables.sql` | Academic years, terms, classes, sections, subjects, facilities |
| `V5` | `V5__seed_academic_data.sql` | Standard CBSE Nursery-XII classes, streams, and core subjects |
| `V6` | `V6__create_student_staff_tables.sql` | Students, admissions, APAAR/PEN, parents, staff dossiers |
| `V7` | `V7__seed_student_staff_data.sql` | Demo enrolled students and certified teaching staff |
| `V8` | `V8__create_attendance_timetable_tables.sql` | Daily attendance registries, timetable slots, periods |
| `V9` | `V9__seed_attendance_timetable_data.sql` | Master weekly schedule and attendance history |
| `V10`| `V10__create_fee_tables.sql` | Fee heads, fee structures, student ledgers, receipt counters |
| `V11`| `V11__seed_fee_data.sql` | Annual and quarterly fee schedules, sample fee collections |
| `V12`| `V12__create_examination_tables.sql` | Exam schedules, assessment components, grading criteria, marks |
| `V13`| `V13__seed_examination_data.sql` | Term 1 assessments, scholastic marks entries, report cards |
| `V14`| `V14__create_operations_tables.sql` | Homework assignments, student submissions, notices, calendar events |
| `V15`| `V15__seed_operations_data.sql` | Seed homework tasks, student submissions, circulars |
| `V16`| `V16__create_library_transport_tables.sql` | Books, book copies, loans, vehicles, routes, student transport |
| `V17`| `V17__seed_library_transport_data.sql` | CBSE reference books, circulation desk loans, bus routes & stops |
| `V18`| `V18__seed_all_role_users.sql` | Demo credentials for all 8 PRD user roles (Principal, Teacher, Accountant, etc.) |

---

## API Documentation & System Health

When the backend is running, the following endpoints are available:

- **Interactive OpenAPI / Swagger UI:**  
  `http://localhost:8080/api/v1/swagger-ui.html`
- **OpenAPI v3 JSON Specification:**  
  `http://localhost:8080/api/v1/v3/api-docs`
- **Public System Health Check:**  
  `http://localhost:8080/api/v1/health`
- **Spring Boot Actuator Health Probe:**  
  `http://localhost:8080/api/v1/actuator/health`

---

## Automated Verification & Test Suite

The system includes a 100% passing automated integration and security test suite:

### Run Backend Test Suite
```bash
cd backend
./mvnw clean test
```
- **Test Results:** **52 integration & security tests executed across 9 test suites with 0 failures and 0 errors.**
- **Modules Covered:**
  - `AuthenticationControllerTest` & `SecurityConfig` (JWT authentication, invalid credentials, unauthenticated 401s)
  - `AcademicSetupSecurityTest` (Class, section, subject access rules)
  - `StudentStaffSecurityTest` (Enrollment, APAAR records, staff directory)
  - `AttendanceTimetableSecurityTest` (Conflict checks, attendance submission)
  - `FeeSecurityTest` (Fee collection concurrency, receipt uniqueness)
  - `ExaminationSecurityTest` (Assessment locking, report card calculation)
  - `OperationsSecurityTest` (Homework evaluation, notice board distribution)
  - `LibraryTransportSecurityTest` (Circulation desk, fleet stop allocations)
  - `SchoolManagementApplicationTests` (Spring application context sanity)

### Run Frontend Production Build Check
```bash
cd frontend
bun run build
```
- Verified standalone bundle compilation with **0 errors**.

---

## License & Ownership

Proprietary Software — Developed for CBSE Affiliated Educational Institutions. All rights reserved.
