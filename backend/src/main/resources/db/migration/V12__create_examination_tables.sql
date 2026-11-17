-- ===========================================================
-- School Management System — V12 Examination & CBSE Assessment Tables
-- ===========================================================

-- 1. Exam Terms / Examination Cycles (e.g. Periodic Test 1, Half Yearly, Term 2)
CREATE TABLE IF NOT EXISTS exam_terms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    academic_year_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(30) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    weightage_percentage DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    description VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT uk_term_year_code UNIQUE (academic_year_id, code),
    CONSTRAINT fk_exam_term_year FOREIGN KEY (academic_year_id) REFERENCES academic_years (id) ON DELETE RESTRICT,
    INDEX idx_term_status (status),
    INDEX idx_term_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Exam Assessments (Subject & Class-wise exam papers with Theory/Internal splits)
CREATE TABLE IF NOT EXISTS exam_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_term_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    assessment_name VARCHAR(100) NOT NULL,
    assessment_type VARCHAR(30) NOT NULL DEFAULT 'THEORY',
    max_marks DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    pass_marks DECIMAL(5,2) NOT NULL DEFAULT 33.00,
    weightage_percentage DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    exam_date DATE,
    room_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT uk_term_class_subject_assessment UNIQUE (exam_term_id, class_id, subject_id, assessment_name),
    CONSTRAINT fk_ea_term FOREIGN KEY (exam_term_id) REFERENCES exam_terms (id) ON DELETE CASCADE,
    CONSTRAINT fk_ea_class FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE RESTRICT,
    CONSTRAINT fk_ea_subject FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE RESTRICT,
    CONSTRAINT fk_ea_room FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE SET NULL,
    INDEX idx_ea_term_class (exam_term_id, class_id),
    INDEX idx_ea_subject (subject_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Student Marks / Assessment Results
CREATE TABLE IF NOT EXISTS student_marks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    assessment_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    marks_obtained DECIMAL(5,2),
    grade VARCHAR(5),
    is_absent BOOLEAN NOT NULL DEFAULT FALSE,
    remarks VARCHAR(255),
    entered_by BIGINT,
    entered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT uk_assessment_student UNIQUE (assessment_id, student_id),
    CONSTRAINT fk_sm_assessment FOREIGN KEY (assessment_id) REFERENCES exam_assessments (id) ON DELETE CASCADE,
    CONSTRAINT fk_sm_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_sm_user FOREIGN KEY (entered_by) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_sm_student (student_id),
    INDEX idx_sm_assessment (assessment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Co-Scholastic Activities Catalog (CBSE Work Ed, Art Ed, Physical Ed, Discipline)
CREATE TABLE IF NOT EXISTS coscholastic_activities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(30) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    scale VARCHAR(30) NOT NULL DEFAULT 'THREE_POINT_A_B_C',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Student Co-Scholastic Grades
CREATE TABLE IF NOT EXISTS student_coscholastic_grades (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_term_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    activity_id BIGINT NOT NULL,
    grade VARCHAR(5) NOT NULL,
    remarks VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT uk_term_student_activity UNIQUE (exam_term_id, student_id, activity_id),
    CONSTRAINT fk_scg_term FOREIGN KEY (exam_term_id) REFERENCES exam_terms (id) ON DELETE CASCADE,
    CONSTRAINT fk_scg_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_scg_activity FOREIGN KEY (activity_id) REFERENCES coscholastic_activities (id) ON DELETE RESTRICT,
    INDEX idx_scg_student (student_id),
    INDEX idx_scg_term (exam_term_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Student Report Cards (Cumulative Official Records)
CREATE TABLE IF NOT EXISTS student_report_cards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_term_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    section_id BIGINT NOT NULL,
    total_marks_obtained DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    max_possible_marks DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    overall_grade VARCHAR(5),
    cgpa DECIMAL(3,1),
    class_rank INT,
    attendance_days_present INT NOT NULL DEFAULT 0,
    total_working_days INT NOT NULL DEFAULT 0,
    class_teacher_remarks VARCHAR(500),
    result_status VARCHAR(30) NOT NULL DEFAULT 'PASSED',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    CONSTRAINT uk_term_student_report UNIQUE (exam_term_id, student_id),
    CONSTRAINT fk_src_term FOREIGN KEY (exam_term_id) REFERENCES exam_terms (id) ON DELETE RESTRICT,
    CONSTRAINT fk_src_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_src_class FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE RESTRICT,
    CONSTRAINT fk_src_section FOREIGN KEY (section_id) REFERENCES sections (id) ON DELETE RESTRICT,
    INDEX idx_src_term_class_sec (exam_term_id, class_id, section_id),
    INDEX idx_src_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
