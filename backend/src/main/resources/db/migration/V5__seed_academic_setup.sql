-- ===========================================================
-- School Management System — V5 Seed Academic Setup
-- ===========================================================

-- 1. Seed School Profile
INSERT INTO school_profile (
    school_name, affiliation_number, school_code, board,
    address, city, state, postal_code, phone, email, website, principal_name
) VALUES (
    'Delhi Public School (Sample CBSE)', 'CBSE/AFF/2026/00123', 'CBSE-00123', 'CBSE',
    'Sector 12, Institutional Area, R.K. Puram', 'New Delhi', 'Delhi', '110022',
    '+91-11-26170055', 'admin@school.internal', 'https://dps-sample.edu.in', 'Dr. S. K. Sharma'
);

-- 2. Seed Academic Years
INSERT INTO academic_years (name, start_date, end_date, is_current, status, created_by) VALUES
('2025-2026', '2025-04-01', '2026-03-31', FALSE, 'CLOSED', 'system'),
('2026-2027', '2026-04-01', '2027-03-31', TRUE, 'ACTIVE', 'system');

-- 3. Seed Rooms & Facilities
INSERT INTO rooms (room_number, building_block, floor, capacity, room_type, created_by) VALUES
('Room 101', 'Primary Block', 1, 40, 'CLASSROOM', 'system'),
('Room 102', 'Primary Block', 1, 40, 'CLASSROOM', 'system'),
('Room 201', 'Middle Block', 2, 40, 'CLASSROOM', 'system'),
('Room 202', 'Middle Block', 2, 40, 'CLASSROOM', 'system'),
('Room 301', 'Senior Block', 3, 40, 'CLASSROOM', 'system'),
('Room 302', 'Senior Block', 3, 40, 'CLASSROOM', 'system'),
('Science Lab-1', 'Main Block', 1, 35, 'LABORATORY', 'system'),
('Computer Lab-A', 'Main Block', 2, 45, 'LABORATORY', 'system'),
('Central Library', 'Library Block', 1, 80, 'LIBRARY', 'system'),
('Auditorium', 'Cultural Block', 0, 400, 'AUDITORIUM', 'system');

-- 4. Seed Classes (Nursery through Class XII)
INSERT INTO classes (name, numeric_grade, stage, display_order, created_by) VALUES
('Nursery', 0, 'FOUNDATIONAL', 1, 'system'),
('LKG', 0, 'FOUNDATIONAL', 2, 'system'),
('UKG', 0, 'FOUNDATIONAL', 3, 'system'),
('Class I', 1, 'PREPARATORY', 4, 'system'),
('Class II', 2, 'PREPARATORY', 5, 'system'),
('Class III', 3, 'PREPARATORY', 6, 'system'),
('Class IV', 4, 'PREPARATORY', 7, 'system'),
('Class V', 5, 'PREPARATORY', 8, 'system'),
('Class VI', 6, 'MIDDLE', 9, 'system'),
('Class VII', 7, 'MIDDLE', 10, 'system'),
('Class VIII', 8, 'MIDDLE', 11, 'system'),
('Class IX', 9, 'SECONDARY', 12, 'system'),
('Class X', 10, 'SECONDARY', 13, 'system'),
('Class XI', 11, 'SENIOR_SECONDARY', 14, 'system'),
('Class XII', 12, 'SENIOR_SECONDARY', 15, 'system');

-- 5. Seed Sections for each Class (Section A and Section B)
INSERT INTO sections (class_id, name, max_capacity, created_by)
SELECT c.id, 'A', 40, 'system' FROM classes c;

INSERT INTO sections (class_id, name, max_capacity, created_by)
SELECT c.id, 'B', 40, 'system' FROM classes c;

-- 6. Seed CBSE Subjects Catalog
INSERT INTO subjects (code, name, subject_type, is_elective, created_by) VALUES
('ENG', 'English Core / Communicative', 'THEORY', FALSE, 'system'),
('HIN', 'Hindi Course A', 'THEORY', FALSE, 'system'),
('MAT', 'Mathematics Standard', 'THEORY', FALSE, 'system'),
('SCI', 'Science & Technology', 'THEORY', FALSE, 'system'),
('SST', 'Social Science', 'THEORY', FALSE, 'system'),
('EVS', 'Environmental Studies', 'THEORY', FALSE, 'system'),
('PHY', 'Physics (Theory & Practical)', 'THEORY', FALSE, 'system'),
('CHE', 'Chemistry (Theory & Practical)', 'THEORY', FALSE, 'system'),
('BIO', 'Biology (Theory & Practical)', 'THEORY', FALSE, 'system'),
('CS', 'Computer Science / IP', 'THEORY', TRUE, 'system'),
('ACC', 'Accountancy', 'THEORY', FALSE, 'system'),
('BST', 'Business Studies', 'THEORY', FALSE, 'system'),
('ECO', 'Economics', 'THEORY', FALSE, 'system'),
('ART', 'Art and Craft Education', 'CO_SCHOLASTIC', FALSE, 'system'),
('PHE', 'Physical & Health Education', 'CO_SCHOLASTIC', FALSE, 'system');

-- 7. Seed Class-Subject Curriculum Mappings
-- Foundational (Nursery, LKG, UKG): English, Hindi, Art, Physical Ed
INSERT INTO class_subjects (class_id, subject_id, is_compulsory, weekly_periods, credits)
SELECT c.id, s.id, TRUE, 6, 100
FROM classes c CROSS JOIN subjects s
WHERE c.stage = 'FOUNDATIONAL' AND s.code IN ('ENG', 'HIN', 'ART', 'PHE');

-- Preparatory (Class I to V): English, Hindi, Math, EVS, Art, Physical Ed
INSERT INTO class_subjects (class_id, subject_id, is_compulsory, weekly_periods, credits)
SELECT c.id, s.id, TRUE, 6, 100
FROM classes c CROSS JOIN subjects s
WHERE c.stage = 'PREPARATORY' AND s.code IN ('ENG', 'HIN', 'MAT', 'EVS', 'ART', 'PHE');

-- Middle (Class VI to VIII): English, Hindi, Math, Science, Social Science, Art, Physical Ed
INSERT INTO class_subjects (class_id, subject_id, is_compulsory, weekly_periods, credits)
SELECT c.id, s.id, TRUE, 5, 100
FROM classes c CROSS JOIN subjects s
WHERE c.stage = 'MIDDLE' AND s.code IN ('ENG', 'HIN', 'MAT', 'SCI', 'SST', 'ART', 'PHE');

-- Secondary (Class IX & X): English, Hindi, Math, Science, Social Science, Physical Ed
INSERT INTO class_subjects (class_id, subject_id, is_compulsory, weekly_periods, credits)
SELECT c.id, s.id, TRUE, 6, 100
FROM classes c CROSS JOIN subjects s
WHERE c.stage = 'SECONDARY' AND s.code IN ('ENG', 'HIN', 'MAT', 'SCI', 'SST', 'PHE');
