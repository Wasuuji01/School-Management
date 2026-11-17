-- ============================================================================
-- Migration V10: Create Fee Management & Institutional Finance Tables
-- Modules: Fee Heads, Structures, Concessions, Student Dues Allocations, Payments & Receipts
-- ============================================================================

-- 1. Fee Heads (e.g. Tuition, Admission, Laboratory, Library, Examination)
CREATE TABLE IF NOT EXISTS fee_heads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    fee_period VARCHAR(20) NOT NULL DEFAULT 'MONTHLY',
    is_refundable BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Fee Structures (Class-wise rates per academic session)
CREATE TABLE IF NOT EXISTS fee_structures (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    academic_year_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    fee_head_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    due_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fs_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT,
    CONSTRAINT fk_fs_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE RESTRICT,
    CONSTRAINT fk_fs_head FOREIGN KEY (fee_head_id) REFERENCES fee_heads(id) ON DELETE RESTRICT,
    CONSTRAINT uk_fee_structure UNIQUE (academic_year_id, class_id, fee_head_id)
);

CREATE INDEX idx_fs_class_year ON fee_structures (class_id, academic_year_id);

-- 3. Fee Concessions & Scholarships
CREATE TABLE IF NOT EXISTS fee_concessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    concession_type VARCHAR(20) NOT NULL DEFAULT 'PERCENTAGE',
    concession_value DECIMAL(12, 2) NOT NULL,
    description VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Student Fee Dues Allocations (Student Fee Ledger)
CREATE TABLE IF NOT EXISTS student_fee_allocations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    fee_structure_id BIGINT NOT NULL,
    academic_year_id BIGINT NOT NULL,
    original_amount DECIMAL(12, 2) NOT NULL,
    discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    net_amount DECIMAL(12, 2) NOT NULL,
    paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
    concession_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_sfa_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_sfa_structure FOREIGN KEY (fee_structure_id) REFERENCES fee_structures(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sfa_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sfa_concession FOREIGN KEY (concession_id) REFERENCES fee_concessions(id) ON DELETE SET NULL
);

CREATE INDEX idx_sfa_student_status ON student_fee_allocations (student_id, status);
CREATE INDEX idx_sfa_due_date ON student_fee_allocations (due_date);

-- 5. Fee Payments & Official Receipts
CREATE TABLE IF NOT EXISTS fee_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    academic_year_id BIGINT NOT NULL,
    total_amount_paid DECIMAL(12, 2) NOT NULL,
    payment_mode VARCHAR(30) NOT NULL DEFAULT 'CASH',
    transaction_reference VARCHAR(100),
    payment_date DATE NOT NULL,
    remarks VARCHAR(255),
    cashier_username VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fp_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT,
    CONSTRAINT fk_fp_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT
);

CREATE INDEX idx_fp_student_date ON fee_payments (student_id, payment_date);
CREATE INDEX idx_fp_receipt ON fee_payments (receipt_number);

-- 6. Fee Payment Items (Mapping payment to specific fee allocations)
CREATE TABLE IF NOT EXISTS fee_payment_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_id BIGINT NOT NULL,
    student_fee_allocation_id BIGINT NOT NULL,
    amount_paid DECIMAL(12, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fpi_payment FOREIGN KEY (payment_id) REFERENCES fee_payments(id) ON DELETE CASCADE,
    CONSTRAINT fk_fpi_allocation FOREIGN KEY (student_fee_allocation_id) REFERENCES student_fee_allocations(id) ON DELETE RESTRICT
);
