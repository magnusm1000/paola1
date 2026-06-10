-- Migration: Add auto_bookmark flag to user
-- 0 = automatic bookmarking off, 1 = on
-- Future feature: bookmarks will be auto-set on Aufgaben whose study_log
-- entries match a heuristic (e.g. duration <= 20 minutes). Exact criteria TBD.

ALTER TABLE `user`
ADD COLUMN `auto_bookmark` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 if Aufgaben should be auto-bookmarked based on study_log heuristics (e.g. duration <= 20 min)';
