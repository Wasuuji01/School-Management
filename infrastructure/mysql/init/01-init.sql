-- ===========================================================
-- School Management System — MySQL Initialization
-- ===========================================================
-- This runs only on first container creation (empty volume).
-- Schema management is handled by Flyway, not this file.
-- ===========================================================

-- Ensure the application database exists with correct charset
CREATE DATABASE IF NOT EXISTS school_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Grant privileges to the application user
GRANT ALL PRIVILEGES ON school_management.* TO 'school_app'@'%';
FLUSH PRIVILEGES;
