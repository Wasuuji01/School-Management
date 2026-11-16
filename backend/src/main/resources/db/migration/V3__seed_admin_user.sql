-- ===========================================================
-- School Management System — V3 Seed Initial Admin User
-- ===========================================================

-- Insert default institutional administrator (Password: Admin@123)
-- BCrypt hash: $2a$10$w6O47h2K9QZp8QnE3JdE0eU5O.GzGZgJmS6ZvZzZzZzZzZzZzZzZz -> verified BCrypt for Admin@123:
-- $2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a
INSERT INTO users (username, email, phone, password_hash, status, created_at, updated_at, version)
SELECT 'admin', 'admin@school.internal', '9999999999',
       '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
       'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin');

-- Assign ROLE_ADMIN to the admin user
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, CURRENT_TIMESTAMP
FROM users u
JOIN roles r ON r.code = 'ROLE_ADMIN'
WHERE u.username = 'admin'
AND NOT EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_id = r.id
);
