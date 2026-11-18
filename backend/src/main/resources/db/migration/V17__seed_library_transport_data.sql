-- ===========================================================
-- School Management System — V17 Seed Library & Transport Data
-- ===========================================================

-- 1. Book Categories
INSERT INTO book_categories (code, name, description, created_by) VALUES
('CBSE-REF', 'CBSE Reference Textbooks', 'Official NCERT and standard CBSE reference textbooks for classes I-XII', 'system'),
('SCI-TECH', 'Science & Technology', 'Physics, Chemistry, Biology, Astronomy, Computing, and AI literature', 'system'),
('MATH', 'Mathematics & Quantitative', 'Pure mathematics, Olympiad preparation, and quantitative reasoning', 'system'),
('LIT-ENG', 'English Literature & Fiction', 'Classic and contemporary English literature, drama, poetry, and novels', 'system'),
('SOC-SCI', 'Social Sciences & History', 'World history, Indian constitution, geography, and economics', 'system');

-- 2. Books Master Catalog
INSERT INTO books (isbn, title, author, publisher, edition, publication_year, category_id, shelf_location, total_copies, available_copies, description, created_by)
SELECT
    '978-8174506344', 'NCERT Mathematics for Class X', 'NCERT Editorial Board', 'National Council of Educational Research and Training', '2024 Edition', 2024,
    c.id, 'Rack A-1, Shelf 1', 5, 4, 'Standard Class X Mathematics textbook covering quadratic equations, trigonometry, and coordinate geometry.', 'system'
FROM book_categories c WHERE c.code = 'CBSE-REF' LIMIT 1;

INSERT INTO books (isbn, title, author, publisher, edition, publication_year, category_id, shelf_location, total_copies, available_copies, description, created_by)
SELECT
    '978-8174506498', 'NCERT Science for Class X', 'NCERT Editorial Board', 'National Council of Educational Research and Training', '2024 Edition', 2024,
    c.id, 'Rack A-1, Shelf 2', 5, 5, 'Class X comprehensive science textbook covering chemical reactions, life processes, and electricity.', 'system'
FROM book_categories c WHERE c.code = 'CBSE-REF' LIMIT 1;

INSERT INTO books (isbn, title, author, publisher, edition, publication_year, category_id, shelf_location, total_copies, available_copies, description, created_by)
SELECT
    '978-0553380163', 'A Brief History of Time', 'Stephen Hawking', 'Bantam Books', 'Updated Edition', 1998,
    c.id, 'Rack B-2, Shelf 3', 3, 2, 'Classic introduction to modern cosmology, black holes, general relativity, and the origin of the universe.', 'system'
FROM book_categories c WHERE c.code = 'SCI-TECH' LIMIT 1;

INSERT INTO books (isbn, title, author, publisher, edition, publication_year, category_id, shelf_location, total_copies, available_copies, description, created_by)
SELECT
    '978-0060935467', 'To Kill a Mockingbird', 'Harper Lee', 'Harper Perennial Modern Classics', '50th Anniversary Edition', 2002,
    c.id, 'Rack C-1, Shelf 1', 4, 3, 'Pulitzer Prize-winning novel examining civil rights, racial injustice, and empathy in the American South.', 'system'
FROM book_categories c WHERE c.code = 'LIT-ENG' LIMIT 1;

INSERT INTO books (isbn, title, author, publisher, edition, publication_year, category_id, shelf_location, total_copies, available_copies, description, created_by)
SELECT
    '978-0330505543', 'India After Gandhi: The History of the World''s Largest Democracy', 'Ramachandra Guha', 'Picador India', 'Revised 10th Anniversary', 2017,
    c.id, 'Rack D-3, Shelf 2', 3, 3, 'Comprehensive historical chronicle of modern India from independence and partition through political transformations.', 'system'
FROM book_categories c WHERE c.code = 'SOC-SCI' LIMIT 1;

-- 3. Individual Book Copies (Barcodes / Accession Numbers)
-- Class X NCERT Math (5 copies)
INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-001', 'GOOD', 'AVAILABLE', '2024-04-10', 180.00, 'system'
FROM books b WHERE b.isbn = '978-8174506344' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-002', 'GOOD', 'ISSUED', '2024-04-10', 180.00, 'system'
FROM books b WHERE b.isbn = '978-8174506344' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-003', 'GOOD', 'AVAILABLE', '2024-04-10', 180.00, 'system'
FROM books b WHERE b.isbn = '978-8174506344' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-004', 'GOOD', 'AVAILABLE', '2024-04-10', 180.00, 'system'
FROM books b WHERE b.isbn = '978-8174506344' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-005', 'GOOD', 'AVAILABLE', '2024-04-10', 180.00, 'system'
FROM books b WHERE b.isbn = '978-8174506344' LIMIT 1;

-- Class X NCERT Science (5 copies)
INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-006', 'GOOD', 'AVAILABLE', '2024-04-10', 195.00, 'system'
FROM books b WHERE b.isbn = '978-8174506498' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-007', 'GOOD', 'AVAILABLE', '2024-04-10', 195.00, 'system'
FROM books b WHERE b.isbn = '978-8174506498' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-008', 'GOOD', 'AVAILABLE', '2024-04-10', 195.00, 'system'
FROM books b WHERE b.isbn = '978-8174506498' LIMIT 1;

-- A Brief History of Time (3 copies)
INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-009', 'GOOD', 'AVAILABLE', '2024-05-15', 450.00, 'system'
FROM books b WHERE b.isbn = '978-0553380163' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-010', 'GOOD', 'ISSUED', '2024-05-15', 450.00, 'system'
FROM books b WHERE b.isbn = '978-0553380163' LIMIT 1;

-- To Kill a Mockingbird (4 copies)
INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-011', 'GOOD', 'ISSUED', '2024-06-01', 320.00, 'system'
FROM books b WHERE b.isbn = '978-0060935467' LIMIT 1;

INSERT INTO book_copies (book_id, accession_number, book_condition, status, purchase_date, price, created_by)
SELECT b.id, 'ACC-2024-012', 'GOOD', 'AVAILABLE', '2024-06-01', 320.00, 'system'
FROM books b WHERE b.isbn = '978-0060935467' LIMIT 1;

-- 4. Sample Book Loans
-- Active Loan: Aarav Mehta borrowed Class X NCERT Math
INSERT INTO book_loans (
    book_copy_id, student_id, borrower_type, issue_date, due_date, status, fine_amount, fine_paid, remarks, issued_by, created_by
)
SELECT
    c.id, s.id, 'STUDENT', CURRENT_DATE - INTERVAL 5 DAY, CURRENT_DATE + INTERVAL 9 DAY, 'ISSUED', 0.00, FALSE, 'Issued for Term 1 preparation', u.id, 'system'
FROM book_copies c
JOIN students s ON s.admission_number = 'ADM-2026-0001'
JOIN users u ON u.username = 'admin'
WHERE c.accession_number = 'ACC-2024-002' LIMIT 1;

-- Overdue Loan: Ananya Kumar borrowed A Brief History of Time (16 days ago, due 2 days ago -> overdue with fine)
INSERT INTO book_loans (
    book_copy_id, student_id, borrower_type, issue_date, due_date, status, fine_amount, fine_paid, remarks, issued_by, created_by
)
SELECT
    c.id, s.id, 'STUDENT', CURRENT_DATE - INTERVAL 16 DAY, CURRENT_DATE - INTERVAL 2 DAY, 'OVERDUE', 10.00, FALSE, 'Overdue by 2 days, ₹5/day fine', u.id, 'system'
FROM book_copies c
JOIN students s ON s.admission_number = 'ADM-2026-0002'
JOIN users u ON u.username = 'admin'
WHERE c.accession_number = 'ACC-2024-010' LIMIT 1;

-- 5. Transport Fleet / Vehicles
INSERT INTO vehicles (
    registration_number, model, capacity, driver_name, driver_phone, driver_license, helper_name, helper_phone, status, insurance_expiry, fitness_expiry, created_by
) VALUES
('DL-01-AB-1001', 'Tata Starbus 40-Seater Ultra', 40, 'Ramesh Kumar', '9876543210', 'DL-01-20150012345', 'Suraj Pal', '9876543220', 'ACTIVE', '2027-03-31', '2027-03-31', 'system'),
('DL-01-AB-1002', 'Eicher Skyline Pro 32-Seater', 32, 'Satish Singh', '9876543211', 'DL-01-20180054321', 'Deepak Verma', '9876543221', 'ACTIVE', '2026-12-31', '2026-12-31', 'system'),
('DL-01-AB-1003', 'Force Traveller 24-Seater Mini', 24, 'Manoj Yadav', '9876543212', 'DL-01-20190098765', 'Vikram Negi', '9876543222', 'ACTIVE', '2027-01-15', '2027-01-15', 'system');

-- 6. Transport Routes
INSERT INTO transport_routes (
    route_code, route_name, vehicle_id, start_point, destination, morning_departure_time, evening_departure_time, monthly_fee, active, created_by
)
SELECT
    'RT-01', 'North Delhi - Rohini Express', v.id, 'Rohini Sector 16', 'Delhi Public School Main Gate', '06:45 AM', '02:30 PM', 2500.00, TRUE, 'system'
FROM vehicles v WHERE v.registration_number = 'DL-01-AB-1001' LIMIT 1;

INSERT INTO transport_routes (
    route_code, route_name, vehicle_id, start_point, destination, morning_departure_time, evening_departure_time, monthly_fee, active, created_by
)
SELECT
    'RT-02', 'South Delhi - Dwarka Line', v.id, 'Dwarka Sector 10 Metro', 'Delhi Public School Main Gate', '06:30 AM', '02:30 PM', 2800.00, TRUE, 'system'
FROM vehicles v WHERE v.registration_number = 'DL-01-AB-1002' LIMIT 1;

-- 7. Route Stops
-- Stops for RT-01
INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Rohini Sector 16 (Mother Dairy)', 1, '06:45 AM', '03:40 PM', 14.5, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-01' LIMIT 1;

INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Madhuban Chowk Red Light', 2, '07:05 AM', '03:20 PM', 10.2, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-01' LIMIT 1;

INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Pitampura Metro Station Gate 2', 3, '07:20 AM', '03:05 PM', 7.8, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-01' LIMIT 1;

INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Shalimar Bagh Club Road', 4, '07:35 AM', '02:50 PM', 4.1, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-01' LIMIT 1;

-- Stops for RT-02
INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Dwarka Sector 10 Metro Gate 1', 1, '06:30 AM', '03:45 PM', 18.0, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-02' LIMIT 1;

INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Janakpuri District Centre', 2, '06:55 AM', '03:20 PM', 12.5, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-02' LIMIT 1;

INSERT INTO route_stops (route_id, stop_name, stop_order, pickup_time, drop_time, distance_km, created_by)
SELECT r.id, 'Dhaula Kuan Interchange', 3, '07:20 AM', '02:55 PM', 6.0, 'system'
FROM transport_routes r WHERE r.route_code = 'RT-02' LIMIT 1;

-- 8. Student Transport Allocation
-- Aarav Mehta allocated to RT-01 at Pitampura Metro
INSERT INTO student_transport_allocations (
    student_id, route_id, stop_id, academic_year_id, start_date, status, emergency_phone, created_by
)
SELECT
    s.id, r.id, st.id, y.id, '2026-04-01', 'ACTIVE', '9820011223', 'system'
FROM students s
JOIN transport_routes r ON r.route_code = 'RT-01'
JOIN route_stops st ON st.route_id = r.id AND st.stop_name LIKE 'Pitampura%'
JOIN academic_years y ON y.name = '2026-2027'
WHERE s.admission_number = 'ADM-2026-0001' LIMIT 1;

-- Ananya Kumar allocated to RT-01 at Shalimar Bagh
INSERT INTO student_transport_allocations (
    student_id, route_id, stop_id, academic_year_id, start_date, status, emergency_phone, created_by
)
SELECT
    s.id, r.id, st.id, y.id, '2026-04-01', 'ACTIVE', '9830022334', 'system'
FROM students s
JOIN transport_routes r ON r.route_code = 'RT-01'
JOIN route_stops st ON st.route_id = r.id AND st.stop_name LIKE 'Shalimar%'
JOIN academic_years y ON y.name = '2026-2027'
WHERE s.admission_number = 'ADM-2026-0002' LIMIT 1;
