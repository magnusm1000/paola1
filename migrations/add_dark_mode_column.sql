-- Migration: Add dark_mode flag to user

ALTER TABLE `user`
ADD COLUMN `dark_mode` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 if user prefers dark mode';
