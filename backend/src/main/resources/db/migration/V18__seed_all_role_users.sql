-- ===========================================================
-- School Management System — V18 Seed Multi-Role Demo Users
-- ===========================================================

-- Standard password for all seed demo users: Admin@123
-- BCrypt Hash: $2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a

-- 1. Insert Demo Users for all remaining PRD Roles
INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'principal', 'principal@school.internal', '9811002233',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'principal');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'teacher', 'teacher@school.internal', '9811003344',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'teacher');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'accountant', 'accountant@school.internal', '9811006677',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'accountant');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'receptionist', 'receptionist@school.internal', '9811007788',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'receptionist');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'librarian', 'librarian@school.internal', '9811008899',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'librarian');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'parent', 'parent@school.internal', '9820011223',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'parent');

INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'student', 'student@school.internal', '9820011224',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'student');

-- 2. Map Roles to Users
INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_PRINCIPAL'
WHERE u.username = 'principal';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_TEACHER'
WHERE u.username = 'teacher';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_ACCOUNTANT'
WHERE u.username = 'accountant';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_RECEPTIONIST'
WHERE u.username = 'receptionist';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_LIBRARIAN'
WHERE u.username = 'librarian';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_PARENT'
WHERE u.username = 'parent';

INSERT IGNORE INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u JOIN roles r ON r.code = 'ROLE_STUDENT'
WHERE u.username = 'student';
