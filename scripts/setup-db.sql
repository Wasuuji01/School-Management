-- ===========================================================
-- School Management System — Local MySQL Quick Setup
-- ===========================================================
-- Run this in MySQL Workbench or mysql CLI as root:
-- mysql -u root -p < setup-db.sql
-- ===========================================================

CREATE DATABASE IF NOT EXISTS school_management
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'school_app'@'localhost' IDENTIFIED BY 'school_dev_password';
CREATE USER IF NOT EXISTS 'school_app'@'%' IDENTIFIED BY 'school_dev_password';

GRANT ALL PRIVILEGES ON school_management.* TO 'school_app'@'localhost';
GRANT ALL PRIVILEGES ON school_management.* TO 'school_app'@'%';

FLUSH PRIVILEGES;

SELECT 'Database school_management and user school_app configured successfully!' AS Status;
