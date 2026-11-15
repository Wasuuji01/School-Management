-- ===========================================================
-- School Management System — V2 Seed Roles and Permissions
-- ===========================================================

-- 1. Insert Standard Roles
INSERT INTO roles (code, name, description, system_role) VALUES
('ROLE_ADMIN', 'School Admin', 'Full administrative access to configure school, manage users, and audit operations', TRUE),
('ROLE_PRINCIPAL', 'Principal', 'Academic supervision, result review/publish, and school-wide operational oversight', TRUE),
('ROLE_TEACHER', 'Teacher', 'Manage assigned classes, record attendance, enter marks, and create homework', TRUE),
('ROLE_ACCOUNTANT', 'Accountant', 'Manage fee structures, student dues, fee collections, and receipts', TRUE),
('ROLE_RECEPTIONIST', 'Receptionist / Front Desk', 'Manage admission enquiries, visitor logs, and basic student intake', TRUE),
('ROLE_LIBRARIAN', 'Librarian', 'Manage book catalog, issue/return cycles, and overdue fines', TRUE),
('ROLE_PARENT', 'Parent / Guardian', 'View linked student academic, fee, attendance, and timetable records', TRUE),
('ROLE_STUDENT', 'Student', 'View personal attendance, timetable, homework, notices, and published results', TRUE);

-- 2. Insert Permissions across modules
INSERT INTO permissions (code, module, description) VALUES
-- Identity & Users
('USER_READ', 'IDENTITY', 'View system users'),
('USER_CREATE', 'IDENTITY', 'Create new users'),
('USER_UPDATE', 'IDENTITY', 'Update user details and status'),
('ROLE_MANAGE', 'IDENTITY', 'Assign roles and permissions'),
('AUDIT_READ', 'IDENTITY', 'View system audit logs'),

-- School & Academics
('SCHOOL_CONFIG', 'ACADEMICS', 'Configure school profile, sessions, terms'),
('CLASS_MANAGE', 'ACADEMICS', 'Manage classes, sections, and subjects'),
('TIMETABLE_MANAGE', 'ACADEMICS', 'Create and modify school timetable'),
('CALENDAR_MANAGE', 'ACADEMICS', 'Manage academic calendar and holidays'),

-- Admissions & Students
('ADMISSION_CREATE', 'STUDENT', 'Create admission enquiry or application'),
('ADMISSION_APPROVE', 'STUDENT', 'Approve student admission and enrollment'),
('STUDENT_READ', 'STUDENT', 'View student directory and profiles'),
('STUDENT_WRITE', 'STUDENT', 'Create or edit student records'),
('STUDENT_EXPORT', 'STUDENT', 'Export student records to Excel/PDF'),

-- Staff
('STAFF_READ', 'STAFF', 'View staff directory'),
('STAFF_WRITE', 'STAFF', 'Create or update staff records'),
('TEACHER_ASSIGN', 'STAFF', 'Assign teachers to classes and subjects'),

-- Attendance
('ATTENDANCE_MARK', 'ATTENDANCE', 'Mark daily student attendance for assigned classes'),
('ATTENDANCE_REVIEW', 'ATTENDANCE', 'Review and approve class attendance'),
('ATTENDANCE_CORRECT', 'ATTENDANCE', 'Make audited corrections to past attendance'),
('STAFF_ATTENDANCE', 'ATTENDANCE', 'Record staff attendance'),

-- Finance
('FEE_STRUCTURE_MANAGE', 'FINANCE', 'Configure fee heads and structures'),
('FEE_READ', 'FINANCE', 'View fee ledgers and dues'),
('FEE_COLLECT', 'FINANCE', 'Collect fee payments and issue receipts'),
('FEE_CONCESSION_APPROVE', 'FINANCE', 'Approve fee concessions or discounts'),
('FEE_REFUND_APPROVE', 'FINANCE', 'Approve fee refunds and reversals'),

-- Examinations
('EXAM_SETUP', 'EXAMINATION', 'Configure examinations, schedules, components'),
('EXAM_MARKS_ENTER', 'EXAMINATION', 'Enter marks for assigned subjects'),
('RESULT_REVIEW', 'EXAMINATION', 'Review exam marks and totals'),
('RESULT_PUBLISH', 'EXAMINATION', 'Publish examination results and report cards'),

-- Homework & Communication
('HOMEWORK_CREATE', 'HOMEWORK', 'Create homework and assignments'),
('NOTICE_CREATE', 'COMMUNICATION', 'Publish school notices and circulars');

-- 3. Map Default Permissions to Roles
-- ADMIN: All permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.code = 'ROLE_ADMIN';

-- PRINCIPAL
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_PRINCIPAL' AND p.code IN (
    'USER_READ', 'AUDIT_READ', 'SCHOOL_CONFIG', 'CLASS_MANAGE', 'TIMETABLE_MANAGE', 'CALENDAR_MANAGE',
    'ADMISSION_APPROVE', 'STUDENT_READ', 'STAFF_READ', 'TEACHER_ASSIGN',
    'ATTENDANCE_REVIEW', 'ATTENDANCE_CORRECT', 'FEE_READ',
    'EXAM_SETUP', 'RESULT_REVIEW', 'RESULT_PUBLISH', 'NOTICE_CREATE'
);

-- TEACHER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_TEACHER' AND p.code IN (
    'STUDENT_READ', 'ATTENDANCE_MARK', 'EXAM_MARKS_ENTER', 'HOMEWORK_CREATE', 'NOTICE_CREATE'
);

-- ACCOUNTANT
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_ACCOUNTANT' AND p.code IN (
    'STUDENT_READ', 'FEE_STRUCTURE_MANAGE', 'FEE_READ', 'FEE_COLLECT'
);

-- RECEPTIONIST
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.code = 'ROLE_RECEPTIONIST' AND p.code IN (
    'ADMISSION_CREATE', 'STUDENT_READ'
);
