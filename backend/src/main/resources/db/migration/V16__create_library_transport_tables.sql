-- ===========================================================
-- School Management System — V16 Library & Transport Tables
-- ===========================================================

-- 1. Book Categories
CREATE TABLE IF NOT EXISTS book_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    INDEX idx_book_cat_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Books Master
CREATE TABLE IF NOT EXISTS books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(30),
    title VARCHAR(255) NOT NULL,
    author VARCHAR(200) NOT NULL,
    publisher VARCHAR(200),
    edition VARCHAR(50),
    publication_year INT,
    category_id BIGINT NOT NULL,
    shelf_location VARCHAR(100),
    total_copies INT NOT NULL DEFAULT 0,
    available_copies INT NOT NULL DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES book_categories (id) ON DELETE RESTRICT,
    INDEX idx_books_isbn (isbn),
    INDEX idx_books_title (title),
    INDEX idx_books_author (author),
    INDEX idx_books_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Book Copies & Barcodes / Accession Numbers
CREATE TABLE IF NOT EXISTS book_copies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id BIGINT NOT NULL,
    accession_number VARCHAR(50) NOT NULL UNIQUE,
    book_condition VARCHAR(30) NOT NULL DEFAULT 'GOOD',
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    purchase_date DATE,
    price DECIMAL(10,2),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_copies_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    INDEX idx_copies_acc (accession_number),
    INDEX idx_copies_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Book Loans (Circulation Desk)
CREATE TABLE IF NOT EXISTS book_loans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_copy_id BIGINT NOT NULL,
    student_id BIGINT,
    staff_id BIGINT,
    borrower_type VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'ISSUED',
    fine_amount DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    fine_paid BOOLEAN NOT NULL DEFAULT FALSE,
    remarks VARCHAR(255),
    issued_by BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_loans_copy FOREIGN KEY (book_copy_id) REFERENCES book_copies (id) ON DELETE RESTRICT,
    CONSTRAINT fk_loans_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE SET NULL,
    CONSTRAINT fk_loans_staff FOREIGN KEY (staff_id) REFERENCES staff (id) ON DELETE SET NULL,
    CONSTRAINT fk_loans_issuer FOREIGN KEY (issued_by) REFERENCES users (id) ON DELETE RESTRICT,
    INDEX idx_loans_student (student_id),
    INDEX idx_loans_staff (staff_id),
    INDEX idx_loans_status (status),
    INDEX idx_loans_due (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Transport Vehicles / Fleet
CREATE TABLE IF NOT EXISTS vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    model VARCHAR(100) NOT NULL,
    capacity INT NOT NULL,
    driver_name VARCHAR(100) NOT NULL,
    driver_phone VARCHAR(20) NOT NULL,
    driver_license VARCHAR(50),
    helper_name VARCHAR(100),
    helper_phone VARCHAR(20),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    insurance_expiry DATE,
    fitness_expiry DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    INDEX idx_vehicles_reg (registration_number),
    INDEX idx_vehicles_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Transport Routes
CREATE TABLE IF NOT EXISTS transport_routes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_code VARCHAR(50) NOT NULL UNIQUE,
    route_name VARCHAR(150) NOT NULL,
    vehicle_id BIGINT,
    start_point VARCHAR(150) NOT NULL,
    destination VARCHAR(150) NOT NULL,
    morning_departure_time VARCHAR(10),
    evening_departure_time VARCHAR(10),
    monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_routes_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE SET NULL,
    INDEX idx_routes_code (route_code),
    INDEX idx_routes_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Route Stops
CREATE TABLE IF NOT EXISTS route_stops (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_id BIGINT NOT NULL,
    stop_name VARCHAR(150) NOT NULL,
    stop_order INT NOT NULL,
    pickup_time VARCHAR(10),
    drop_time VARCHAR(10),
    distance_km DECIMAL(5,2),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_stops_route FOREIGN KEY (route_id) REFERENCES transport_routes (id) ON DELETE CASCADE,
    INDEX idx_stops_route_order (route_id, stop_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Student Transport Allocations
CREATE TABLE IF NOT EXISTS student_transport_allocations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    stop_id BIGINT NOT NULL,
    academic_year_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    emergency_phone VARCHAR(20),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT fk_alloc_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_alloc_route FOREIGN KEY (route_id) REFERENCES transport_routes (id) ON DELETE RESTRICT,
    CONSTRAINT fk_alloc_stop FOREIGN KEY (stop_id) REFERENCES route_stops (id) ON DELETE RESTRICT,
    CONSTRAINT fk_alloc_academic_year FOREIGN KEY (academic_year_id) REFERENCES academic_years (id) ON DELETE RESTRICT,
    INDEX idx_alloc_student (student_id),
    INDEX idx_alloc_route (route_id),
    INDEX idx_alloc_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Insert Module Permissions
INSERT INTO permissions (code, module, description) VALUES
('LIBRARY_READ', 'LIBRARY', 'View book catalog, loans, and library records'),
('LIBRARY_MANAGE', 'LIBRARY', 'Add, update or delete book catalog items and copies'),
('LIBRARY_ISSUE', 'LIBRARY', 'Issue books to students or staff'),
('LIBRARY_RETURN', 'LIBRARY', 'Process book returns and record fines'),
('TRANSPORT_READ', 'TRANSPORT', 'View vehicles, routes, stops and transport allocations'),
('TRANSPORT_MANAGE', 'TRANSPORT', 'Manage fleet, routes, and bus stops'),
('TRANSPORT_ALLOCATE', 'TRANSPORT', 'Allocate transport routes to students')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Map Permissions to Roles
-- ADMIN: all new permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_ADMIN' AND p.code IN (
    'LIBRARY_READ', 'LIBRARY_MANAGE', 'LIBRARY_ISSUE', 'LIBRARY_RETURN',
    'TRANSPORT_READ', 'TRANSPORT_MANAGE', 'TRANSPORT_ALLOCATE'
);

-- PRINCIPAL: all read and manage
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_PRINCIPAL' AND p.code IN (
    'LIBRARY_READ', 'LIBRARY_MANAGE', 'LIBRARY_ISSUE', 'LIBRARY_RETURN',
    'TRANSPORT_READ', 'TRANSPORT_MANAGE', 'TRANSPORT_ALLOCATE'
);

-- LIBRARIAN: library permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_LIBRARIAN' AND p.code IN (
    'LIBRARY_READ', 'LIBRARY_MANAGE', 'LIBRARY_ISSUE', 'LIBRARY_RETURN'
);
