-- ============================================================================
-- Migration V9: Seed Sample Attendance & Timetable Records
-- ============================================================================

-- 1. Seed Sample Student Attendance for Class X-A & Class I-A
INSERT INTO student_attendance (
    student_id, class_id, section_id, academic_year_id, attendance_date, status, remarks, marked_by_username
)
SELECT
    st.id, st.class_id, st.section_id, st.academic_year_id, '2026-11-16', 'PRESENT', 'On time', 'admin'
FROM students st;

INSERT INTO student_attendance (
    student_id, class_id, section_id, academic_year_id, attendance_date, status, remarks, marked_by_username
)
SELECT
    st.id, st.class_id, st.section_id, st.academic_year_id, '2026-11-15', 'PRESENT', 'Normal', 'admin'
FROM students st;

-- 2. Seed Sample Staff Attendance
INSERT INTO staff_attendance (
    staff_id, attendance_date, status, check_in_time, check_out_time, remarks, marked_by_username
)
SELECT
    s.id, '2026-11-16', 'PRESENT', '08:15:00', '16:30:00', 'Biometric Verified', 'admin'
FROM staff s;

-- 3. Seed Sample Timetable Slots for Class X-A (Monday to Friday, periods 1 through 5)
-- Monday
INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'MONDAY', 1, '08:30:00', '09:15:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'MAT'
JOIN staff t ON t.employee_code = 'EMP-2026-002'
JOIN rooms r ON r.room_number = 'Room 301'
WHERE y.name = '2026-2027';

INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'MONDAY', 2, '09:15:00', '10:00:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'SCI'
JOIN staff t ON t.employee_code = 'EMP-2026-003'
JOIN rooms r ON r.room_number = 'Science Lab-1'
WHERE y.name = '2026-2027';

INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'MONDAY', 3, '10:00:00', '10:45:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'ENG'
JOIN staff t ON t.employee_code = 'EMP-2026-004'
JOIN rooms r ON r.room_number = 'Room 301'
WHERE y.name = '2026-2027';

INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'MONDAY', 4, '10:45:00', '11:15:00', NULL, NULL, NULL, 'BREAK'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
WHERE y.name = '2026-2027';

INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'MONDAY', 5, '11:15:00', '12:00:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'SST'
JOIN staff t ON t.employee_code = 'EMP-2026-001'
JOIN rooms r ON r.room_number = 'Room 301'
WHERE y.name = '2026-2027';

-- Tuesday
INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'TUESDAY', 1, '08:30:00', '09:15:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'SCI'
JOIN staff t ON t.employee_code = 'EMP-2026-003'
JOIN rooms r ON r.room_number = 'Room 301'
WHERE y.name = '2026-2027';

INSERT INTO timetable_slots (academic_year_id, class_id, section_id, day_of_week, period_number, start_time, end_time, subject_id, teacher_id, room_id, slot_type)
SELECT
    y.id, c.id, sec.id, 'TUESDAY', 2, '09:15:00', '10:00:00', subj.id, t.id, r.id, 'LECTURE'
FROM academic_years y
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'MAT'
JOIN staff t ON t.employee_code = 'EMP-2026-002'
JOIN rooms r ON r.room_number = 'Room 301'
WHERE y.name = '2026-2027';
