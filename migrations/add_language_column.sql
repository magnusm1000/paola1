-- Migration: Add language flag to user
-- 0 = Deutsch, 1 = Englisch

ALTER TABLE `user`
ADD COLUMN `language` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0 = Deutsch, 1 = Englisch';
