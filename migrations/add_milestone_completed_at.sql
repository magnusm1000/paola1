-- Migration: Add completed_at to milestone for the check-off overview
-- NULL = offener Meilenstein, Timestamp = abgehakt (inkl. Zeitpunkt)

ALTER TABLE `milestone`
  ADD COLUMN `completed_at` TIMESTAMP NULL DEFAULT NULL COMMENT 'gesetzt, wenn der Meilenstein abgehakt wurde (NULL = offen)' AFTER `position`;
