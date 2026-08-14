-- Sichtbarkeitsstufe für geteilte offene Fragen (siehe init-db.sql).
-- Gilt nur für Fragen mit is_public = 1:
--   'course' = für alle Mitglieder des Kurses sichtbar (bisheriges Verhalten)
--   'staff'  = nur für Lehrende/Tutor:innen des Kurses (und die Autorin selbst)
ALTER TABLE `tasks`
  ADD COLUMN `share_scope` enum('course','staff') NOT NULL DEFAULT 'course'
  COMMENT 'nur relevant wenn is_public=1: sichtbar fuer den ganzen Kurs oder nur fuer Lehrende/Tutoren'
  AFTER `is_public`;
