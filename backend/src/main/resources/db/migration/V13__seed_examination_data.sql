-- ===========================================================
-- School Management System — V13 Seed Examination & CBSE Data
-- ===========================================================

-- 1. Seed CBSE Exam Terms for Academic Year 2026-2027
INSERT INTO exam_terms (academic_year_id, name, code, start_date, end_date, weightage_percentage, status, description, created_by)
SELECT 
    ay.id, 'Periodic Test 1', 'PT1', '2026-07-15', '2026-07-25', 10.00, 'COMPLETED', 'First periodic cycle of 40-mark assessment', 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO exam_terms (academic_year_id, name, code, start_date, end_date, weightage_percentage, status, description, created_by)
SELECT 
    ay.id, 'Term 1 / Half Yearly Examination', 'HY', '2026-09-18', '2026-09-30', 40.00, 'PUBLISHED', 'Mid-term summative assessment with CBSE internal weightage', 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO exam_terms (academic_year_id, name, code, start_date, end_date, weightage_percentage, status, description, created_by)
SELECT 
    ay.id, 'Periodic Test 2', 'PT2', '2026-12-10', '2026-12-20', 10.00, 'ONGOING', 'Pre-board diagnostic test series', 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

INSERT INTO exam_terms (academic_year_id, name, code, start_date, end_date, weightage_percentage, status, description, created_by)
SELECT 
    ay.id, 'Term 2 / Annual Board Prep Exam', 'ANNUAL', '2027-02-20', '2027-03-10', 40.00, 'DRAFT', 'Comprehensive final examination', 'system'
FROM academic_years ay WHERE ay.name = '2026-2027';

-- 2. Seed Co-Scholastic Activities
INSERT INTO coscholastic_activities (name, code, category, scale, display_order, created_by) VALUES
('Work Education (Skill / Pre-Vocational)', 'WORK_ED', 'CO_SCHOLASTIC', 'THREE_POINT_A_B_C', 1, 'system'),
('Art Education (Visual & Performing Arts)', 'ART_ED', 'CO_SCHOLASTIC', 'THREE_POINT_A_B_C', 2, 'system'),
('Health & Physical Education (Sports & Yoga)', 'HEALTH_PE', 'CO_SCHOLASTIC', 'THREE_POINT_A_B_C', 3, 'system'),
('Discipline (Ethics, Attendance & Values)', 'DISCIPLINE', 'DISCIPLINE', 'THREE_POINT_A_B_C', 4, 'system');

-- 3. Seed Class X Exam Assessments for Term 1 (HY)
-- English Core
INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Theory Examination', 'THEORY', 80.00, 26.40, 80.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'ENG';

INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Internal Assessment / ASL', 'INTERNAL_ASSESSMENT', 20.00, 6.60, 20.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'ENG';

-- Hindi Course A
INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Theory Examination', 'THEORY', 80.00, 26.40, 80.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'HIN';

INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Internal Assessment', 'INTERNAL_ASSESSMENT', 20.00, 6.60, 20.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'HIN';

-- Mathematics Standard
INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Theory Examination', 'THEORY', 80.00, 26.40, 80.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'MAT';

INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Lab Practical & Portfolio', 'INTERNAL_ASSESSMENT', 20.00, 6.60, 20.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'MAT';

-- Science & Technology
INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Theory Examination', 'THEORY', 80.00, 26.40, 80.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'SCI';

INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Science Lab Practical', 'PRACTICAL', 20.00, 6.60, 20.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'SCI';

-- Social Science
INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Theory Examination', 'THEORY', 80.00, 26.40, 80.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'SST';

INSERT INTO exam_assessments (exam_term_id, class_id, subject_id, assessment_name, assessment_type, max_marks, pass_marks, weightage_percentage, created_by)
SELECT t.id, c.id, s.id, 'Project & Map Work', 'INTERNAL_ASSESSMENT', 20.00, 6.60, 20.00, 'system'
FROM exam_terms t, classes c, subjects s
WHERE t.code = 'HY' AND c.name = 'Class X' AND s.code = 'SST';

-- 4. Seed Marks for Student Aman Sharma (ADM-2024-001) in Term 1 (HY)
-- English: 74/80 (A1), 19/20 (A1) -> Total 93/100 (A1)
INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 74.00, 'A1', FALSE, 'Excellent vocabulary and expression', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'ENG' AND ea.assessment_name = 'Theory Examination' AND st.admission_number = 'ADM-2024-001';

INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 19.00, 'A1', FALSE, 'Fluent ASL presentation', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'ENG' AND ea.assessment_name = 'Internal Assessment / ASL' AND st.admission_number = 'ADM-2024-001';

-- Hindi: 70/80 (B1), 18/20 (A2) -> Total 88/100 (A2)
INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 70.00, 'B1', FALSE, 'Good comprehension and handwriting', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'HIN' AND ea.assessment_name = 'Theory Examination' AND st.admission_number = 'ADM-2024-001';

INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 18.00, 'A2', FALSE, 'Active in dialogue delivery', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'HIN' AND ea.assessment_name = 'Internal Assessment' AND st.admission_number = 'ADM-2024-001';

-- Mathematics: 78/80 (A1), 20/20 (A1) -> Total 98/100 (A1)
INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 78.00, 'A1', FALSE, 'Outstanding analytical ability', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'MAT' AND ea.assessment_name = 'Theory Examination' AND st.admission_number = 'ADM-2024-001';

INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 20.00, 'A1', FALSE, 'Flawless lab file and activities', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'MAT' AND ea.assessment_name = 'Lab Practical & Portfolio' AND st.admission_number = 'ADM-2024-001';

-- Science: 72/80 (A2), 19/20 (A1) -> Total 91/100 (A1)
INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 72.00, 'A2', FALSE, 'Strong conceptual foundation', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'SCI' AND ea.assessment_name = 'Theory Examination' AND st.admission_number = 'ADM-2024-001';

INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 19.00, 'A1', FALSE, 'Punctual in practical submissions', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'SCI' AND ea.assessment_name = 'Science Lab Practical' AND st.admission_number = 'ADM-2024-001';

-- Social Science: 73/80 (A2), 18/20 (A2) -> Total 91/100 (A1)
INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 73.00, 'A2', FALSE, 'Accurate map pointing and reasoning', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'SST' AND ea.assessment_name = 'Theory Examination' AND st.admission_number = 'ADM-2024-001';

INSERT INTO student_marks (assessment_id, student_id, marks_obtained, grade, is_absent, remarks, created_by)
SELECT ea.id, st.id, 18.00, 'A2', FALSE, 'Well-researched project work', 'system'
FROM exam_assessments ea, students st, subjects s, exam_terms t
WHERE t.code = 'HY' AND ea.exam_term_id = t.id AND ea.subject_id = s.id AND s.code = 'SST' AND ea.assessment_name = 'Project & Map Work' AND st.admission_number = 'ADM-2024-001';

-- 5. Seed Co-Scholastic Grades for Aman Sharma
INSERT INTO student_coscholastic_grades (exam_term_id, student_id, activity_id, grade, remarks, created_by)
SELECT t.id, st.id, ca.id, 'A', 'Very creative and cooperative in team activities', 'system'
FROM exam_terms t, students st, coscholastic_activities ca
WHERE t.code = 'HY' AND st.admission_number = 'ADM-2024-001' AND ca.code = 'WORK_ED';

INSERT INTO student_coscholastic_grades (exam_term_id, student_id, activity_id, grade, remarks, created_by)
SELECT t.id, st.id, ca.id, 'A', 'Shows keen artistic interest and precision', 'system'
FROM exam_terms t, students st, coscholastic_activities ca
WHERE t.code = 'HY' AND st.admission_number = 'ADM-2024-001' AND ca.code = 'ART_ED';

INSERT INTO student_coscholastic_grades (exam_term_id, student_id, activity_id, grade, remarks, created_by)
SELECT t.id, st.id, ca.id, 'A', 'High physical stamina and leadership in games', 'system'
FROM exam_terms t, students st, coscholastic_activities ca
WHERE t.code = 'HY' AND st.admission_number = 'ADM-2024-001' AND ca.code = 'HEALTH_PE';

INSERT INTO student_coscholastic_grades (exam_term_id, student_id, activity_id, grade, remarks, created_by)
SELECT t.id, st.id, ca.id, 'A', 'Exemplary behavior and punctuality', 'system'
FROM exam_terms t, students st, coscholastic_activities ca
WHERE t.code = 'HY' AND st.admission_number = 'ADM-2024-001' AND ca.code = 'DISCIPLINE';

-- 6. Seed Consolidated Report Card for Aman Sharma in Term 1 (HY)
-- Total Marks: 93 + 88 + 98 + 91 + 91 = 461 / 500 = 92.20% -> Overall Grade A1, CGPA 9.6
INSERT INTO student_report_cards (
    exam_term_id, student_id, class_id, section_id, total_marks_obtained, max_possible_marks,
    percentage, overall_grade, cgpa, class_rank, attendance_days_present, total_working_days,
    class_teacher_remarks, result_status, is_published, published_at, created_by
)
SELECT 
    t.id, st.id, c.id, sec.id, 461.00, 500.00,
    92.20, 'A1', 9.6, 1, 88, 92,
    'Aman displays outstanding dedication, disciplined study habits, and excellent critical thinking skills. Keep it up!',
    'PASSED', TRUE, CURRENT_TIMESTAMP, 'system'
FROM exam_terms t, students st, classes c, sections sec
WHERE t.code = 'HY' AND st.admission_number = 'ADM-2024-001' AND c.name = 'Class X' AND sec.name = 'A' AND sec.class_id = c.id;
