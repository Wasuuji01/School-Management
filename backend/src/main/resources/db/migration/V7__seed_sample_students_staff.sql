-- ===========================================================
-- School Management System — V7 Seed Students & Staff
-- ===========================================================

-- 1. Seed Faculty & Administrative Staff
INSERT INTO staff (
    employee_code, first_name, last_name, gender, date_of_birth,
    designation, department, employment_type, qualification, date_of_joining,
    phone, email, pan_number, aadhaar_number, status, created_by
) VALUES
('EMP-2026-001', 'Sunil', 'Sharma', 'MALE', '1975-08-15', 'Principal / Headmaster', 'ACADEMIC', 'PERMANENT', 'Ph.D. Education, M.Sc. Physics, B.Ed.', '2015-04-01', '9811002233', 'principal@school.internal', 'AAAPS1234F', '381249102847', 'ACTIVE', 'system'),
('EMP-2026-002', 'Rakesh', 'Verma', 'MALE', '1984-06-21', 'PGT Mathematics', 'ACADEMIC', 'PERMANENT', 'M.Sc. Mathematics, B.Ed.', '2018-07-01', '9811003344', 'r.verma@school.internal', 'BBBPV5678G', '581249102848', 'ACTIVE', 'system'),
('EMP-2026-003', 'Anita', 'Gupta', 'FEMALE', '1988-11-12', 'TGT Science', 'ACADEMIC', 'PERMANENT', 'M.Sc. Chemistry, B.Ed.', '2020-09-15', '9811004455', 'a.gupta@school.internal', 'CCCPG9012H', '681249102849', 'ACTIVE', 'system'),
('EMP-2026-004', 'Meenakshi', 'Sinha', 'FEMALE', '1990-03-25', 'TGT English', 'ACADEMIC', 'PROBATION', 'M.A. English Literature, B.Ed.', '2023-04-10', '9811005566', 'm.sinha@school.internal', 'DDDMS3456J', '781249102850', 'ACTIVE', 'system'),
('EMP-2026-005', 'Dinesh', 'Agrawal', 'MALE', '1982-01-18', 'Senior Accountant', 'ADMINISTRATIVE', 'PERMANENT', 'M.Com, CA-Inter', '2017-02-01', '9811006677', 'accounts@school.internal', 'EEEPA7890K', '881249102851', 'ACTIVE', 'system'),
('EMP-2026-006', 'Pooja', 'Sharma', 'FEMALE', '1993-07-30', 'Front Desk Officer', 'ADMINISTRATIVE', 'CONTRACT', 'B.A. Mass Comm', '2022-11-01', '9811007788', 'frontdesk@school.internal', 'FFFPS2345L', '981249102852', 'ACTIVE', 'system');

-- 2. Seed Parents / Guardians
INSERT INTO parents (
    first_name, last_name, relation_type, occupation, annual_income,
    phone, email, address, created_by
) VALUES
('Vikram', 'Mehta', 'FATHER', 'Software Architect', 2400000.00, '9820011223', 'vikram.mehta@example.com', 'Flat 402, Royal Palms, New Delhi', 'system'),
('Priya', 'Mehta', 'MOTHER', 'Professor', 1600000.00, '9820011224', 'priya.mehta@example.com', 'Flat 402, Royal Palms, New Delhi', 'system'),
('Rajesh', 'Kumar', 'FATHER', 'Government Officer (IRS)', 1800000.00, '9830022334', 'rajesh.kumar@example.com', 'B-14, IFS Colony, Chanakyapuri, New Delhi', 'system'),
('Sunita', 'Kumar', 'MOTHER', 'Homemaker', 0.00, '9830022335', 'sunita.kumar@example.com', 'B-14, IFS Colony, Chanakyapuri, New Delhi', 'system'),
('Amit', 'Bansal', 'FATHER', 'Chartered Accountant', 2200000.00, '9840033445', 'amit.bansal@example.com', 'C-88, South Extension Part II, New Delhi', 'system');

-- 3. Seed Students (Admission 2026)
-- Query Class IDs and Section IDs dynamically
INSERT INTO students (
    admission_number, roll_number, first_name, middle_name, last_name,
    date_of_birth, gender, blood_group, category, mother_tongue,
    aadhaar_number, apaar_id, pen_number, admission_date,
    class_id, section_id, academic_year_id, status,
    emergency_contact_name, emergency_contact_phone, created_by
)
SELECT
    'ADM-2026-0001', '01', 'Aarav', 'V.', 'Mehta',
    '2016-04-12', 'MALE', 'O_POSITIVE', 'GENERAL', 'Hindi',
    '492019283746', 'APAAR-2026-10001', 'PEN-2026-9001', '2026-04-05',
    c.id, s.id, y.id, 'ACTIVE',
    'Vikram Mehta (Father)', '9820011223', 'system'
FROM classes c
JOIN sections s ON s.class_id = c.id AND s.name = 'A'
JOIN academic_years y ON y.name = '2026-2027'
WHERE c.name = 'Class I' LIMIT 1;

INSERT INTO students (
    admission_number, roll_number, first_name, middle_name, last_name,
    date_of_birth, gender, blood_group, category, mother_tongue,
    aadhaar_number, apaar_id, pen_number, admission_date,
    class_id, section_id, academic_year_id, status,
    emergency_contact_name, emergency_contact_phone, created_by
)
SELECT
    'ADM-2026-0002', '02', 'Ananya', 'R.', 'Kumar',
    '2016-09-24', 'FEMALE', 'B_POSITIVE', 'OBC', 'Hindi',
    '592019283747', 'APAAR-2026-10002', 'PEN-2026-9002', '2026-04-06',
    c.id, s.id, y.id, 'ACTIVE',
    'Rajesh Kumar (Father)', '9830022334', 'system'
FROM classes c
JOIN sections s ON s.class_id = c.id AND s.name = 'A'
JOIN academic_years y ON y.name = '2026-2027'
WHERE c.name = 'Class I' LIMIT 1;

INSERT INTO students (
    admission_number, roll_number, first_name, middle_name, last_name,
    date_of_birth, gender, blood_group, category, mother_tongue,
    aadhaar_number, apaar_id, pen_number, admission_date,
    class_id, section_id, academic_year_id, status,
    emergency_contact_name, emergency_contact_phone, created_by
)
SELECT
    'ADM-2026-0003', '15', 'Rohan', 'A.', 'Bansal',
    '2011-02-18', 'MALE', 'A_POSITIVE', 'GENERAL', 'English',
    '692019283748', 'APAAR-2026-10003', 'PEN-2026-9003', '2026-04-02',
    c.id, s.id, y.id, 'ACTIVE',
    'Amit Bansal (Father)', '9840033445', 'system'
FROM classes c
JOIN sections s ON s.class_id = c.id AND s.name = 'A'
JOIN academic_years y ON y.name = '2026-2027'
WHERE c.name = 'Class X' LIMIT 1;

-- 4. Map Student to Parents
INSERT INTO student_parents (student_id, parent_id, is_primary_contact)
SELECT st.id, p.id, TRUE
FROM students st, parents p
WHERE st.admission_number = 'ADM-2026-0001' AND p.phone = '9820011223';

INSERT INTO student_parents (student_id, parent_id, is_primary_contact)
SELECT st.id, p.id, TRUE
FROM students st, parents p
WHERE st.admission_number = 'ADM-2026-0002' AND p.phone = '9830022334';

INSERT INTO student_parents (student_id, parent_id, is_primary_contact)
SELECT st.id, p.id, TRUE
FROM students st, parents p
WHERE st.admission_number = 'ADM-2026-0003' AND p.phone = '9840033445';

-- 5. Seed Teacher Allocations
INSERT INTO teacher_allocations (
    staff_id, class_id, section_id, subject_id, academic_year_id, is_class_teacher, created_by
)
SELECT
    st.id, c.id, sec.id, subj.id, y.id, TRUE, 'system'
FROM staff st
JOIN classes c ON c.name = 'Class X'
JOIN sections sec ON sec.class_id = c.id AND sec.name = 'A'
JOIN subjects subj ON subj.code = 'MAT'
JOIN academic_years y ON y.name = '2026-2027'
WHERE st.employee_code = 'EMP-2026-002' LIMIT 1;
