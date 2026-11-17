-- ============================================================================
-- Migration V8: Create Attendance & Timetable Tables
-- Modules: Attendance (Student & Staff daily registers) and Timetable (Weekly master schedules)
-- ============================================================================

-- 1. Student Daily Attendance Register
CREATE TABLE IF NOT EXISTS student_attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    section_id BIGINT NOT NULL,
    academic_year_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PRESENT',
    remarks VARCHAR(255),
    marked_by_username VARCHAR(100),
    marked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_sa_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_sa_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sa_section FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sa_academic_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT,
    CONSTRAINT uk_sa_student_date UNIQUE (student_id, attendance_date)
);

CREATE INDEX idx_sa_section_date ON student_attendance (section_id, attendance_date);
CREATE INDEX idx_sa_date ON student_attendance (attendance_date);
CREATE INDEX idx_sa_status ON student_attendance (status);

-- 2. Staff Daily Attendance Register
CREATE TABLE IF NOT EXISTS staff_attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    staff_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PRESENT',
    check_in_time TIME,
    check_out_time TIME,
    remarks VARCHAR(255),
    marked_by_username VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_staff_att FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
    CONSTRAINT uk_staff_att_date UNIQUE (staff_id, attendance_date)
);

CREATE INDEX idx_staff_att_date ON staff_attendance (attendance_date);
CREATE INDEX idx_staff_att_status ON staff_attendance (status);

-- 3. Master Timetable Slots
CREATE TABLE IF NOT EXISTS timetable_slots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    academic_year_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    section_id BIGINT NOT NULL,
    day_of_week VARCHAR(20) NOT NULL,
    period_number INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    subject_id BIGINT,
    teacher_id BIGINT,
    room_id BIGINT,
    slot_type VARCHAR(20) NOT NULL DEFAULT 'LECTURE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tt_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE CASCADE,
    CONSTRAINT fk_tt_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    CONSTRAINT fk_tt_section FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    CONSTRAINT fk_tt_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    CONSTRAINT fk_tt_teacher FOREIGN KEY (teacher_id) REFERENCES staff(id) ON DELETE SET NULL,
    CONSTRAINT fk_tt_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL,
    CONSTRAINT uk_tt_section_slot UNIQUE (section_id, academic_year_id, day_of_week, period_number)
);

CREATE INDEX idx_tt_teacher_slot ON timetable_slots (teacher_id, academic_year_id, day_of_week, period_number);
CREATE INDEX idx_tt_room_slot ON timetable_slots (room_id, academic_year_id, day_of_week, period_number);
