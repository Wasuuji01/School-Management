-- ============================================================================
-- Migration V11: Seed Fee Heads, Structures, Concessions, Dues & Sample Payments
-- ============================================================================

-- 1. Seed Fee Heads
INSERT INTO fee_heads (name, code, description, fee_period, is_refundable) VALUES
('Tuition Fee', 'TUI', 'Monthly instructional tuition and CBSE curriculum delivery', 'MONTHLY', FALSE),
('Admission & Registration Fee', 'ADM', 'One-time initial enrollment and registration charges', 'ONE_TIME', FALSE),
('Science & Computer Lab Fee', 'LAB', 'Annual lab consumables, software licenses and practical equipment', 'ANNUAL', FALSE),
('Library & Learning Resources', 'LIB', 'Annual library books subscription, digital journals and reading room', 'ANNUAL', FALSE),
('Examination & Assessment Fee', 'EXAM', 'CBSE periodic assessments and term-end board exam logistics', 'TERMLY', FALSE),
('Sports & Physical Education', 'SPT', 'Annual sports equipment, ground maintenance and physical coaching', 'ANNUAL', FALSE),
('Campus Development & Smart Infra', 'DEV', 'Smart board maintenance, IT network and campus security', 'ANNUAL', FALSE);

-- 2. Seed Fee Concessions
INSERT INTO fee_concessions (name, code, concession_type, concession_value, description, is_active) VALUES
('RTE / EWS Scheme', 'EWS_100', 'PERCENTAGE', 100.00, 'Right to Education & Economically Weaker Section 100% waiver', TRUE),
('Sibling Discount', 'SIBLING_25', 'PERCENTAGE', 25.00, 'Concession for younger siblings studying concurrently', TRUE),
('Staff Ward Scholarship', 'STAFF_50', 'PERCENTAGE', 50.00, 'Staff dependent academic tuition scholarship', TRUE),
('Merit Scholar Award', 'MERIT_10', 'PERCENTAGE', 10.00, 'Academic excellence score concession', TRUE);

-- 3. Seed Fee Structures for Active Session (2026-2027)
-- Class I Fees
INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 3000.00, '2026-04-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class I' AND fh.code = 'TUI';

INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 15000.00, '2026-04-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class I' AND fh.code = 'ADM';

INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 1000.00, '2026-05-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class I' AND fh.code = 'LIB';

-- Class X Fees
INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 4500.00, '2026-04-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class X' AND fh.code = 'TUI';

INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 3500.00, '2026-05-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class X' AND fh.code = 'LAB';

INSERT INTO fee_structures (academic_year_id, class_id, fee_head_id, amount, due_date)
SELECT y.id, c.id, fh.id, 2500.00, '2026-08-10'
FROM academic_years y, classes c, fee_heads fh
WHERE y.name = '2026-2027' AND c.name = 'Class X' AND fh.code = 'EXAM';

-- 4. Seed Student Fee Allocations (Dues)
-- Dues for Rohan Bansal (Class X)
INSERT INTO student_fee_allocations (
    student_id, fee_structure_id, academic_year_id, original_amount, discount_amount, net_amount, paid_amount, due_date, status
)
SELECT
    st.id, fs.id, fs.academic_year_id, fs.amount, 0.00, fs.amount, fs.amount, fs.due_date, 'PAID'
FROM students st
JOIN classes c ON c.name = 'Class X' AND st.class_id = c.id
JOIN fee_structures fs ON fs.class_id = c.id
JOIN fee_heads fh ON fh.id = fs.fee_head_id AND fh.code = 'TUI'
WHERE st.admission_number = 'ADM-2026-0003' LIMIT 1;

INSERT INTO student_fee_allocations (
    student_id, fee_structure_id, academic_year_id, original_amount, discount_amount, net_amount, paid_amount, due_date, status
)
SELECT
    st.id, fs.id, fs.academic_year_id, fs.amount, 0.00, fs.amount, 0.00, fs.due_date, 'UNPAID'
FROM students st
JOIN classes c ON c.name = 'Class X' AND st.class_id = c.id
JOIN fee_structures fs ON fs.class_id = c.id
JOIN fee_heads fh ON fh.id = fs.fee_head_id AND fh.code = 'LAB'
WHERE st.admission_number = 'ADM-2026-0003' LIMIT 1;

-- 5. Seed Sample Payment Receipt
INSERT INTO fee_payments (
    receipt_number, student_id, academic_year_id, total_amount_paid, payment_mode, transaction_reference, payment_date, remarks, cashier_username
)
SELECT
    'REC-2026-0001', st.id, st.academic_year_id, 4500.00, 'UPI', 'UPI-REF-9876543210', '2026-04-05', 'April 2026 Tuition Fee Paid', 'admin'
FROM students st
WHERE st.admission_number = 'ADM-2026-0003' LIMIT 1;

-- 6. Map Payment to Allocation Item
INSERT INTO fee_payment_items (payment_id, student_fee_allocation_id, amount_paid)
SELECT
    fp.id, sfa.id, 4500.00
FROM fee_payments fp, student_fee_allocations sfa
WHERE fp.receipt_number = 'REC-2026-0001' AND sfa.status = 'PAID' LIMIT 1;
