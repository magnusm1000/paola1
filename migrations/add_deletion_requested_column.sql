-- Migration: Add a data-deletion request flag to user.
-- Wird gesetzt (Zeitstempel), wenn ein Teilnehmer im Profil die Löschung seiner
-- Daten anfragt. NULL = keine Anfrage. Forschende können anhand dieser Spalte die
-- betroffenen Nutzer ermitteln und die Löschung durchführen.

ALTER TABLE `user`
ADD COLUMN `deletion_requested_at` timestamp NULL DEFAULT NULL
  COMMENT 'Zeitpunkt einer Datenlöschungs-Anfrage des Nutzers; NULL = keine Anfrage';
