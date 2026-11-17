-- ===========================================================
-- School Management System — V15 Seed Teaching & Communication Data
-- ===========================================================

-- 1. Seed Sample Homework Assignments for Class X-A
-- English Assignment
INSERT INTO homework (class_id, section_id, subject_id, teacher_id, title, description, assigned_date, due_date, max_marks, status, created_by)
SELECT 
    c.id, sec.id, s.id, u.id,
    'Critical Analysis of Julius Caesar Act III',
    'Write a 500-word critical essay highlighting the rhetorical devices used in Antony''s funeral speech and Brutus'' monologue.',
    CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY), 20.00, 'ASSIGNED', 'system'
FROM classes c, sections sec, subjects s, users u
WHERE c.name = 'Class X' AND sec.name = 'A' AND sec.class_id = c.id AND s.code = 'ENG' AND u.username = 'admin';

-- Mathematics Assignment
INSERT INTO homework (class_id, section_id, subject_id, teacher_id, title, description, assigned_date, due_date, max_marks, status, created_by)
SELECT 
    c.id, sec.id, s.id, u.id,
    'Quadratic Equations — CBSE Board Questions (2020-2025)',
    'Solve the 15 attached high-frequency word problems on quadratic equations involving speed, time, work, and geometrical areas.',
    CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY), 25.00, 'ASSIGNED', 'system'
FROM classes c, sections sec, subjects s, users u
WHERE c.name = 'Class X' AND sec.name = 'A' AND sec.class_id = c.id AND s.code = 'MAT' AND u.username = 'admin';

-- Science Practical Assignment
INSERT INTO homework (class_id, section_id, subject_id, teacher_id, title, description, assigned_date, due_date, max_marks, status, created_by)
SELECT 
    c.id, sec.id, s.id, u.id,
    'Chemistry Practical: Preparation of Carbon Dioxide & Verification',
    'Submit the experimental procedure, balanced chemical reaction, observations with lime water, and precautions in your practical records.',
    CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY), 15.00, 'ASSIGNED', 'system'
FROM classes c, sections sec, subjects s, users u
WHERE c.name = 'Class X' AND sec.name = 'A' AND sec.class_id = c.id AND s.code = 'SCI' AND u.username = 'admin';

-- 2. Seed Homework Submissions
-- Aman Sharma (ADM-2024-001) for English
INSERT INTO homework_submissions (homework_id, student_id, submission_date, submission_text, status, marks_obtained, teacher_feedback, evaluated_at, evaluated_by, created_by)
SELECT 
    h.id, st.id, CURRENT_TIMESTAMP,
    'Submitted the complete essay focusing on irony, ethos, pathos, and crowd psychology during the funeral forum.',
    'EVALUATED', 19.00, 'Superb depth of textual citations and vocabulary. Commendable analysis!', CURRENT_TIMESTAMP, u.id, 'system'
FROM homework h, students st, users u
WHERE h.title = 'Critical Analysis of Julius Caesar Act III' AND st.admission_number = 'ADM-2024-001' AND u.username = 'admin';

-- Aman Sharma for Mathematics
INSERT INTO homework_submissions (homework_id, student_id, submission_date, submission_text, status, marks_obtained, teacher_feedback, evaluated_at, evaluated_by, created_by)
SELECT 
    h.id, st.id, CURRENT_TIMESTAMP,
    'Completed all 15 word problems with step-by-step discriminant calculations.',
    'EVALUATED', 24.50, 'Excellent clarity in factorization steps. Neat presentation.', CURRENT_TIMESTAMP, u.id, 'system'
FROM homework h, students st, users u
WHERE h.title = 'Quadratic Equations — CBSE Board Questions (2020-2025)' AND st.admission_number = 'ADM-2024-001' AND u.username = 'admin';

-- Priya Patel (ADM-2024-002) for English
INSERT INTO homework_submissions (homework_id, student_id, submission_date, submission_text, status, marks_obtained, teacher_feedback, evaluated_at, evaluated_by, created_by)
SELECT 
    h.id, st.id, CURRENT_TIMESTAMP,
    'Detailed response on Antony speech rhetorical questions and emotional manipulation of the Roman mob.',
    'EVALUATED', 18.00, 'Good structure and flow. Work on paragraph transitions.', CURRENT_TIMESTAMP, u.id, 'system'
FROM homework h, students st, users u
WHERE h.title = 'Critical Analysis of Julius Caesar Act III' AND st.admission_number = 'ADM-2024-002' AND u.username = 'admin';

-- 3. Seed Institutional Notices & Circulars
INSERT INTO notices (title, content, category, target_audience, priority, published_at, expires_at, is_active, author_id, created_by)
SELECT 
    'Annual Athletic Meet 2026 — Schedule & Event Selection',
    'The Annual Sports and Athletic Meet for Classes VI to XII is scheduled on November 25, 2026. Students interested in 100m, 400m relay, long jump, shot put, and march past must register with their House Masters before November 10.',
    'EVENT', 'ALL', 'HIGH', CURRENT_TIMESTAMP, DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY), TRUE, u.id, 'system'
FROM users u WHERE u.username = 'admin';

INSERT INTO notices (title, content, category, target_audience, priority, published_at, expires_at, is_active, author_id, created_by)
SELECT 
    'Half Yearly Examination Schedule & CBSE Sample Papers Released',
    'The official date sheet for Term 1 / Half Yearly examinations has been published on the portal. CBSE sample papers and marking schemes are available in the academic resources section.',
    'EXAMINATION', 'STUDENTS', 'URGENT', CURRENT_TIMESTAMP, DATE_ADD(CURRENT_DATE, INTERVAL 45 DAY), TRUE, u.id, 'system'
FROM users u WHERE u.username = 'admin';

INSERT INTO notices (title, content, category, target_audience, priority, published_at, expires_at, is_active, author_id, created_by)
SELECT 
    'Parent-Teacher Meeting (PTM) for Term 1 Review',
    'Dear Parents, the Parent-Teacher Meeting to discuss academic progress, attendance records, and mid-term report cards will take place on Saturday from 8:30 AM to 1:00 PM in the senior block.',
    'ACADEMIC', 'PARENTS', 'HIGH', CURRENT_TIMESTAMP, DATE_ADD(CURRENT_DATE, INTERVAL 20 DAY), TRUE, u.id, 'system'
FROM users u WHERE u.username = 'admin';

INSERT INTO notices (title, content, category, target_audience, priority, published_at, expires_at, is_active, author_id, created_by)
SELECT 
    'Winter Vacation Schedule Notification',
    'The school will remain closed for Winter Vacation from December 25, 2026 to January 5, 2027. School will reopen with regular timings on January 6, 2027.',
    'HOLIDAY', 'ALL', 'NORMAL', CURRENT_TIMESTAMP, '2027-01-10', TRUE, u.id, 'system'
FROM users u WHERE u.username = 'admin';

-- 4. Seed Academic Calendar Events for Academic Year 2026-2027
INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Independence Day Celebration', 'Flag hoisting, national anthem, patriotic cultural performance, and speeches.',
    'HOLIDAY', '2026-08-15', '2026-08-15', TRUE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Mid-Term Summative Assessments (HY)', 'CBSE curriculum Half Yearly written examination window for Nursery to Class XII.',
    'EXAMINATION', '2026-09-18', '2026-09-30', FALSE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Mahatma Gandhi Jayanti', 'National Holiday observing the birth anniversary of Mahatma Gandhi.',
    'HOLIDAY', '2026-10-02', '2026-10-02', TRUE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Diwali Festival Break', 'School holiday on the occasion of Dhanteras, Diwali, Govardhan Puja, and Bhai Dooj.',
    'HOLIDAY', '2026-10-30', '2026-11-03', TRUE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Annual Sports & Athletic Meet', 'Inter-house track and field competitions, drills, and prize distribution.',
    'SPORTS', '2026-11-25', '2026-11-25', FALSE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Winter Vacation', 'Winter break for students and faculty.',
    'HOLIDAY', '2026-12-25', '2027-01-05', TRUE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO academic_events (academic_year_id, title, description, event_type, start_date, end_date, is_holiday, created_by)
SELECT 
    ay.id, 'Annual Cultural Day & Exhibition', 'Showcasing student arts, drama, science exhibits, and musical presentations.',
    'CULTURAL', '2027-01-20', '2027-01-20', FALSE, 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';
