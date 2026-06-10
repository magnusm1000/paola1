-- Migration: Add is_pomodoro flag to study_log

ALTER TABLE `study_log`
ADD COLUMN `is_pomodoro` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 if pomodoro timer was used';
