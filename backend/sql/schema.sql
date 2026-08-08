-- Employee Expense Tracker - MySQL Schema
-- Run this file first: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

-- ========================
-- USERS TABLE
-- ========================
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    department VARCHAR(100) DEFAULT 'General',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================
-- CATEGORIES TABLE
-- ========================
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO categories (name) VALUES
    ('Travel'), ('Food'), ('Office Supplies'), ('Software'), ('Accommodation'), ('Miscellaneous')
ON DUPLICATE KEY UPDATE name = name;

-- ========================
-- EXPENSES TABLE
-- ========================
CREATE TABLE IF NOT EXISTS expenses (
    expense_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    expense_date DATE NOT NULL,
    notes VARCHAR(255),
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

-- ========================
-- REFERENCE: AGGREGATE QUERIES USED BY THE BACKEND
-- ========================

-- Total spending per category for a given user (INNER JOIN + GROUP BY)
-- SELECT c.name AS category, SUM(e.amount) AS total_spent, COUNT(*) AS expense_count
-- FROM expenses e
-- INNER JOIN categories c ON e.category_id = c.category_id
-- WHERE e.user_id = ?
-- GROUP BY c.name
-- ORDER BY total_spent DESC;

-- Monthly spending summary per user (INNER JOIN + GROUP BY)
-- SELECT u.name, DATE_FORMAT(e.expense_date, '%Y-%m') AS month, SUM(e.amount) AS total
-- FROM expenses e
-- INNER JOIN users u ON e.user_id = u.user_id
-- GROUP BY u.name, month
-- ORDER BY month DESC;
