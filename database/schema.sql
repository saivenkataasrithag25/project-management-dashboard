CREATE DATABASE IF NOT EXISTS project_management;

USE project_management;

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE team_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    role VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    status ENUM('Planning','In Progress','Completed','On Hold')
        DEFAULT 'Planning',
    priority ENUM('Low','Medium','High')
        DEFAULT 'Medium',
    start_date DATE,
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    assigned_to INT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status ENUM('To Do','In Progress','Completed')
        DEFAULT 'To Do',
    priority ENUM('Low','Medium','High')
        DEFAULT 'Medium',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
        ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES team_members(id)
        ON DELETE SET NULL
);

CREATE TABLE activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

INSERT INTO activities (message)
VALUES ('Project Management Dashboard database initialized');

INSERT INTO projects
(name, description, status, priority, start_date, due_date)
VALUES
(
    'Website Development',
    'Develop a responsive company website.',
    'In Progress',
    'High',
    '2026-12-01',
    '2027-01-15'
),
(
    'Mobile App Development',
    'Build a mobile application for customers.',
    'Planning',
    'Medium',
    '2026-12-10',
    '2027-02-15'
),
(
    'Database Management System',
    'Design and implement a relational database.',
    'Completed',
    'High',
    '2026-11-01',
    '2026-12-15'
),
(
    'Marketing Dashboard',
    'Create an analytics dashboard for marketing.',
    'On Hold',
    'Low',
    '2026-12-05',
    '2027-01-30'
);

INSERT INTO tasks
(project_id, title, description, status, priority, due_date)
VALUES
(1, 'Design Homepage', 'Create the homepage layout.', 'Completed', 'High', '2026-12-28'),
(1, 'Develop Login Page', 'Implement user login functionality.', 'In Progress', 'High', '2027-01-05'),
(1, 'Build Contact Page', 'Create the contact page.', 'To Do', 'Medium', '2027-01-10'),
(2, 'Prepare UI Design', 'Create mobile application wireframes.', 'In Progress', 'High', '2027-01-15'),
(2, 'Develop Registration', 'Implement registration functionality.', 'To Do', 'Medium', '2027-01-25'),
(3, 'Create Database Schema', 'Design database tables and relationships.', 'Completed', 'High', '2026-12-10'),
(4, 'Prepare Marketing Report', 'Collect marketing analytics requirements.', 'To Do', 'Low', '2027-01-20');

CREATE TABLE IF NOT EXISTS project_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    admin_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS admin_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL UNIQUE,
    theme ENUM('light','dark') DEFAULT 'light',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
   