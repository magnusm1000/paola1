-- Seed test data for study_log (Weekly Overview Testing)
-- Run this manually if the init-db.sql didn't run

-- First, ensure we have the dev fallback user (sso_id must be 'armin5e' for local dev)
INSERT INTO `user` (`id`, `sso_id`, `nickname`, `preferences`, `is_tutor`) VALUES
(1, 'armin5e', 'Test Nutzer', '{}', 1)
ON DUPLICATE KEY UPDATE `sso_id` = 'armin5e', `nickname` = 'Test Nutzer';

-- Add a test course
INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(1, 1, 'Test Kurs', 'Ein Testkurs für Entwicklung')
ON DUPLICATE KEY UPDATE `title` = 'Test Kurs';

-- Add a test exercise sheet
INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(1, 'Übungsblatt 1', 1)
ON DUPLICATE KEY UPDATE `title` = 'Übungsblatt 1';

-- Add test exercises
INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(1, 1, 'Aufgabe 1', 'Beschreibung Aufgabe 1', 'Lösung 1'),
(2, 1, 'Aufgabe 2', 'Beschreibung Aufgabe 2', 'Lösung 2'),
(3, 1, 'Aufgabe 3', 'Beschreibung Aufgabe 3', 'Lösung 3')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Clear existing test data for user 1
DELETE FROM `study_log` WHERE `student_id` = 1;

-- This week (Mon-Sun of current week)
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 9 HOUR + INTERVAL 45 MINUTE, 2700),
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 1 DAY + INTERVAL 14 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 1 DAY + INTERVAL 14 HOUR + INTERVAL 30 MINUTE, 1800),
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 2 DAY + INTERVAL 10 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 2 DAY + INTERVAL 10 HOUR + INTERVAL 60 MINUTE, 3600),
(1, 3, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 3 DAY + INTERVAL 16 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 3 DAY + INTERVAL 16 HOUR + INTERVAL 25 MINUTE, 1500);

-- Last week
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY) + INTERVAL 10 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY) + INTERVAL 10 HOUR + INTERVAL 35 MINUTE, 2100),
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 5 DAY) + INTERVAL 15 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 5 DAY) + INTERVAL 15 HOUR + INTERVAL 50 MINUTE, 3000),
(1, 3, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 3 DAY) + INTERVAL 11 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 3 DAY) + INTERVAL 11 HOUR + INTERVAL 40 MINUTE, 2400);

-- 2 weeks ago
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 14 DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 14 DAY) + INTERVAL 9 HOUR + INTERVAL 90 MINUTE, 5400),
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 12 DAY) + INTERVAL 14 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 12 DAY) + INTERVAL 14 HOUR + INTERVAL 20 MINUTE, 1200),
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 10 DAY) + INTERVAL 16 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 10 DAY) + INTERVAL 16 HOUR + INTERVAL 55 MINUTE, 3300);

-- 3 weeks ago
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 21 DAY) + INTERVAL 10 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 21 DAY) + INTERVAL 10 HOUR + INTERVAL 15 MINUTE, 900),
(1, 3, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 19 DAY) + INTERVAL 13 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 19 DAY) + INTERVAL 13 HOUR + INTERVAL 45 MINUTE, 2700);

-- 4 weeks ago
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 28 DAY) + INTERVAL 11 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 28 DAY) + INTERVAL 11 HOUR + INTERVAL 70 MINUTE, 4200),
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 26 DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 26 DAY) + INTERVAL 9 HOUR + INTERVAL 30 MINUTE, 1800),
(1, 3, 1, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 25 DAY) + INTERVAL 15 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 25 DAY) + INTERVAL 15 HOUR + INTERVAL 40 MINUTE, 2400);

-- Verify data was inserted
SELECT 'Study logs inserted:' AS status, COUNT(*) AS count FROM study_log WHERE student_id = 1;
