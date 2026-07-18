-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server-Version:               11.6.2-MariaDB - mariadb.org binary distribution
-- Server-Betriebssystem:        Win64
-- HeidiSQL Version:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Exportiere Datenbank-Struktur für testdb
CREATE DATABASE IF NOT EXISTS `testdb` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_ai_ci */;
USE `testdb`;

-- Exportiere Struktur von Tabelle testdb.badges
CREATE TABLE IF NOT EXISTS `badges` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `icon` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.course
CREATE TABLE IF NOT EXISTS `course` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `owner_id` int(11) NOT NULL,
  `title` varchar(128) NOT NULL,
  `description` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  KEY `owner_id_2` (`owner_id`),
  CONSTRAINT `course_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Einrichten von unterschiedlichen Kursen mit owner_id (lehrender), Titel der Veranstaltung und Beschreibung';

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.exercise
CREATE TABLE IF NOT EXISTS `exercise` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sheet_id` int(11) NOT NULL,
  `title` tinytext NOT NULL,
  `description` text NOT NULL,
  `solution` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sheet_id` (`sheet_id`),
  CONSTRAINT `exercise_ibfk_1` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.exercise_hint
CREATE TABLE IF NOT EXISTS `exercise_hint` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `exercise_id` int(11) NOT NULL,
  `text` text NOT NULL,
  `order` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `exercise_id` (`exercise_id`),
  CONSTRAINT `exercise_hint_ibfk_1` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.exercise_log
CREATE TABLE IF NOT EXISTS `exercise_log` (
  `student_id` int(11) NOT NULL,
  `exercise_id` int(11) NOT NULL,
  `correct` tinyint(1) NOT NULL,
  `answers` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`answers`)),
  `notes` text NOT NULL,
  `rating` text DEFAULT NULL,
  PRIMARY KEY (`student_id`,`exercise_id`),
  KEY `exercise_id` (`exercise_id`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `exercise_log_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `exercise_log_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.exercise_sheet
CREATE TABLE IF NOT EXISTS `exercise_sheet` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(128) NOT NULL,
  `course_id` int(11) NOT NULL,
  `valid_from` varchar(50) DEFAULT NULL,
  `valid_until` varchar(50) DEFAULT NULL,
  `pdf_path` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `exercise_sheet_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.study_log
CREATE TABLE IF NOT EXISTS `study_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `student_id` int(11) NOT NULL,
  `exercise_id` int(11) DEFAULT NULL,
  `sheet_id` int(11) NOT NULL,
  `start` datetime NOT NULL,
  `end` datetime NOT NULL,
  `duration` int(11) NOT NULL COMMENT 'seconds from start to end',
  `is_pomodoro` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 if pomodoro timer was used',
  PRIMARY KEY (`id`),
  KEY `student_id` (`student_id`),
  KEY `exercise_id` (`exercise_id`),
  KEY `sheet_id` (`sheet_id`),
  CONSTRAINT `study_log_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `user` (`id`),
  CONSTRAINT `study_log_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE SET NULL ON UPDATE SET NULL,
  CONSTRAINT `study_log_ibfk_3` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=69 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.survey
CREATE TABLE IF NOT EXISTS `survey` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `survey_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `code` int(6) DEFAULT NULL,
  `active` tinyint(6) NOT NULL DEFAULT 0 COMMENT '1 =active 0=inactice',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.survey_questions
CREATE TABLE IF NOT EXISTS `survey_questions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `survey_id` int(11) NOT NULL DEFAULT 0,
  `survey_name` varchar(255) NOT NULL,
  `question_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL DEFAULT '{"type":"comment","name":"suggestions","title":"Haben Sie Vorschläge zur Verbesserung?"}',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.survey_results
CREATE TABLE IF NOT EXISTS `survey_results` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `survey_id` int(11) DEFAULT NULL,
  `survey_name` varchar(255) NOT NULL,
  `results_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`results_json`)),
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `code` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `survey_results_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.survey_tracking
CREATE TABLE IF NOT EXISTS `survey_tracking` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `survey_id` int(11) DEFAULT NULL,
  `tracking_code` int(11) DEFAULT NULL,
  `zeitstempel` timestamp NULL DEFAULT NULL,
  `aktion` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.survey_codes
CREATE TABLE IF NOT EXISTS `survey_codes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `survey_id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `created_at` timestamp DEFAULT current_timestamp(),
  `expires_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `survey_id` (`survey_id`),
  CONSTRAINT `survey_codes_ibfk_1` FOREIGN KEY (`survey_id`) REFERENCES `survey` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.tasks
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `sheet_id` int(11) NULL,
  `course_id` int(11) NULL,
  `title` varchar(128) NOT NULL DEFAULT '',
  `text` varchar(255) NOT NULL,
  `completed` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `is_public` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sheet_id` (`sheet_id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `tasks_ibfk_course` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.user
CREATE TABLE IF NOT EXISTS `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sso_id` varchar(255) DEFAULT NULL,
  `nickname` varchar(255) NOT NULL DEFAULT 'Nutzer',
  `is_tutor` int(1) NOT NULL DEFAULT 1 COMMENT 'Gibt an ob es ein Student ist (1) oder ein Tutor (2) oder Lehrender/Admin (0)',
  `activation_code` varchar(16) DEFAULT NULL,
  `code_used` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 wenn der Aktivierungscode bereits zum Erstellen eines Kontos verwendet wurde',
  `username` varchar(64) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `deletion_requested_at` timestamp NULL DEFAULT NULL COMMENT 'Zeitpunkt einer Datenlöschungs-Anfrage des Nutzers; NULL = keine Anfrage',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_activation_code` (`activation_code`),
  UNIQUE KEY `unique_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Nutzerstammdaten';

-- Verknüpft Nutzer mit Kursen (n:m). Ein Nutzer (eine user.id) kann über
-- mehrere Zeilen Mitglied in beliebig vielen Kursen sein (auch mit unterschiedlichen Rollen)
CREATE TABLE IF NOT EXISTS `course_membership` (
    `id`        int(11)  NOT NULL AUTO_INCREMENT,
    `user_id`   int(11)  NOT NULL,
    `course_id` int(11)  NOT NULL,
    `role`      enum('student','tutor','prof','forsch') NOT NULL DEFAULT 'student',
    `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_user_course` (`user_id`,`course_id`),
    KEY `course_id` (`course_id`),
    KEY `user_id`   (`user_id`),
    CONSTRAINT `cm_ibfk_user`   FOREIGN KEY (`user_id`)   REFERENCES `user`   (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `cm_ibfk_course` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Aktivierungscodes pro Kurs -> wiederverwendbar:
--  viele Studierende treten demselben Kurs mit demselben Code bei. max_uses/expires_at/
-- is_active erlauben optionale Begrenzung
CREATE TABLE IF NOT EXISTS `course_activation_code` (
    `id`         int(11)     NOT NULL AUTO_INCREMENT,
    `course_id`  int(11)     NOT NULL,
    `code`       varchar(32) NOT NULL,
    `role`       enum('student','tutor','prof','forsch') NOT NULL DEFAULT 'student' COMMENT 'Rolle, die der Code beim Einloesen vergibt',
    `is_active`  tinyint(1)  NOT NULL DEFAULT 1,
    `max_uses`   int(11)     DEFAULT NULL COMMENT 'NULL = unbegrenzt nutzbar',
    `uses_count` int(11)     NOT NULL DEFAULT 0 COMMENT 'wie oft der Code bereits eingelöst wurde',
    `expires_at` timestamp   NULL DEFAULT NULL,
    `created_at` timestamp   NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_course_code` (`code`),
    KEY `course_id` (`course_id`),
    CONSTRAINT `cac_ibfk_course` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Studien laufen analog zu Kursen: eigene Entitaet mit Besitzer, Beschreibung und
-- Aktivierungscodes. Ein Nutzer tritt einer Studie ueber einen Code bei (study_membership).
CREATE TABLE IF NOT EXISTS `study` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `owner_id` int(11) NOT NULL,
  `title` varchar(128) NOT NULL,
  `description` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  CONSTRAINT `study_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Studien, analog zu Kursen, mit owner_id (Forschende), Titel und Beschreibung';

-- Verknüpft Nutzer mit Studien (n:m), analog zu course_membership.
CREATE TABLE IF NOT EXISTS `study_membership` (
    `id`        int(11)  NOT NULL AUTO_INCREMENT,
    `user_id`   int(11)  NOT NULL,
    `study_id`  int(11)  NOT NULL,
    `role`      enum('participant','researcher') NOT NULL DEFAULT 'participant',
    `joined_at` timestamp NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_user_study` (`user_id`,`study_id`),
    KEY `study_id` (`study_id`),
    KEY `user_id`  (`user_id`),
    CONSTRAINT `sm_ibfk_user`  FOREIGN KEY (`user_id`)  REFERENCES `user`  (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `sm_ibfk_study` FOREIGN KEY (`study_id`) REFERENCES `study` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Aktivierungscodes pro Studie, analog zu course_activation_code.
CREATE TABLE IF NOT EXISTS `study_activation_code` (
    `id`         int(11)     NOT NULL AUTO_INCREMENT,
    `study_id`   int(11)     NOT NULL,
    `code`       varchar(32) NOT NULL,
    `role`       enum('participant','researcher') NOT NULL DEFAULT 'participant' COMMENT 'Rolle, die der Code beim Einloesen vergibt',
    `is_active`  tinyint(1)  NOT NULL DEFAULT 1,
    `max_uses`   int(11)     DEFAULT NULL COMMENT 'NULL = unbegrenzt nutzbar',
    `uses_count` int(11)     NOT NULL DEFAULT 0 COMMENT 'wie oft der Code bereits eingelöst wurde',
    `expires_at` timestamp   NULL DEFAULT NULL,
    `created_at` timestamp   NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_study_code` (`code`),
    KEY `study_id` (`study_id`),
    CONSTRAINT `sac_ibfk_study` FOREIGN KEY (`study_id`) REFERENCES `study` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
--
-- Exportiere Struktur von Tabelle testdb.preferences
CREATE TABLE IF NOT EXISTS `preferences` (
  `user_id` int(11) NOT NULL,
  `gate_connected` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 wenn Integration zum Gate aktiv ist',
  `data_sharing` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 wenn Lernfortschritt fuer Lehrende/Tutoren freigegeben ist',
  `gamification` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 wenn Gamification-Elemente (Badges, Meilensteine) angezeigt werden',
  `dark_mode` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 if user prefers dark mode',
  `language` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0 = Deutsch, 1 = Englisch',
  `auto_bookmark` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 wenn Aufgaben nach study_log heuristic gesetzt werden sollen',
  PRIMARY KEY (`user_id`),
  CONSTRAINT `preferences_ibfk_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Nutzereinstellungen (1:1 zu user)';

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.bookmark
-- Flags sind als nullable timestamps modelliert: die EXISTENZ eines datums
-- wirkt als flag.
--   auto_created_at  -> gesetzt, wenn die zeile automatisch erstellt wurde
--   user_created_at  -> gesetzt, wenn der user das bookmark manuell gesetzt hat
--   deleted_at       -> gesetzt, wenn der user das bookmark gelöscht hat (NULL = aktiv)
-- Keine UNIQUE-constraint auf (user_id, exercise_id): wird ein auto-gesetztes
-- bookmark gelöscht und später wieder manuell gesetzt, entsteht eine neue zeile.
CREATE TABLE IF NOT EXISTS `bookmark` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `exercise_id` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `auto_created_at` timestamp NULL DEFAULT NULL,
  `user_created_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `exercise_id` (`exercise_id`),
  KEY `user_exercise` (`user_id`, `exercise_id`),
  CONSTRAINT `bookmark_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookmark_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS hint_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    exercise_id INT NOT NULL,
    sheet_id INT NOT NULL,
    timestamp DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    -- FOREIGN KEY (student_id) REFERENCES users(id),
    -- FOREIGN KEY (exercise_id) REFERENCES exercises(id),
    -- FOREIGN KEY (sheet_id) REFERENCES sheets(id)
);

-- Exportiere Struktur von Tabelle testdb.user_badges
CREATE TABLE IF NOT EXISTS `user_badges` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `badge_id` int(11) NOT NULL,
  `unlocked_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `badge_id` (`badge_id`),
  CONSTRAINT `user_badges_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_badges_ibfk_2` FOREIGN KEY (`badge_id`) REFERENCES `badges` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Daten-Export vom Benutzer nicht ausgewählt

-- Exportiere Struktur von Tabelle testdb.milestone
CREATE TABLE IF NOT EXISTS `milestone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` text NOT NULL,
  `position` int(11) NOT NULL DEFAULT 0 COMMENT 'Vom Nutzer definierte reihenfolge der milestone karten',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT 'gesetzt, wenn der Meilenstein abgehakt wurde (NULL = offen)',
  `due_date` date DEFAULT NULL COMMENT 'optionales Fälligkeitsdatum des Hauptthemas (NULL = kein Datum)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `milestone_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Exportiere Struktur von Tabelle testdb.milestone_subtopic
-- Ein Meilenstein ist ein Hauptthema (z.B. "Kurs bestehen") und kann mehrere
-- abhakbare Unterpunkte haben. Der Abschluss des Hauptthemas wird aus den
-- Unterpunkten abgeleitet, daher wird milestone.completed_at nicht mehr genutzt.
CREATE TABLE IF NOT EXISTS `milestone_subtopic` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `milestone_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `position` int(11) NOT NULL DEFAULT 0 COMMENT 'Reihenfolge der Unterpunkte innerhalb eines Meilensteins',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT 'gesetzt, wenn der Unterpunkt abgehakt wurde (NULL = offen)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `milestone_id` (`milestone_id`),
  CONSTRAINT `milestone_subtopic_ibfk_1` FOREIGN KEY (`milestone_id`) REFERENCES `milestone` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Exportiere Struktur von Tabelle testdb.notification
CREATE TABLE IF NOT EXISTS `notification` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `text_content` text NOT NULL,
  `background_color` varchar(255) DEFAULT NULL,
  `text_color` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- SAMPLE DATA
INSERT INTO `survey` (`id`, `survey_name`, `description`, `active`) VALUES
(2, 'Paola Feedback', 'Bitte bewerten Sie die Anwendung.', 1);

INSERT INTO `survey_questions` (`survey_id`, `survey_name`, `question_json`) VALUES
(2, 'Paola Feedback', '{"type":"rating","name":"satisfaction","title":"Wie zufrieden sind Sie mit der Anwendung?","minRateDescription":"Gar nicht","maxRateDescription":"Sehr"}'),
(2, 'Paola Feedback', '{"type":"comment","name":"improvements","title":"Was können wir verbessern?"}');

-- TEST DATA FOR STUDY_LOG (Weekly Overview Testing)
-- First, ensure we have the dev fallback user (sso_id must be 'armin5e' for local dev auth)
INSERT INTO `user` (`id`, `sso_id`, `nickname`, `is_tutor`) VALUES
(1, 'armin5e', 'Test Nutzer', 1)
ON DUPLICATE KEY UPDATE `sso_id` = 'armin5e', `nickname` = 'Test Nutzer';

-- Default-Preferences fuer den Dev-User
INSERT INTO `preferences` (`user_id`) VALUES (1)
ON DUPLICATE KEY UPDATE `user_id` = `user_id`;

-- Vorgenerierte Aktivierungscodes zum Testen des Login-Flows
INSERT INTO `user` (`id`, `nickname`, `activation_code`, `code_used`) VALUES
(101, 'Teilnehmer 1', 'akt001', 0),
(102, 'Teilnehmer 2', 'akt002', 0),
(103, 'Teilnehmer 3', 'akt003', 0),
(104, 'Teilnehmer 4', 'akt004', 0),
(105, 'Teilnehmer 5', 'akt005', 0),
(106, 'Teilnehmer 6', 'akt006', 0),
(107, 'Teilnehmer 7', 'akt007', 0),
(108, 'Teilnehmer 8', 'akt008', 0),
(109, 'Teilnehmer 9', 'akt009', 0),
(110, 'Teilnehmer 10', 'akt010', 0)
ON DUPLICATE KEY UPDATE `activation_code` = VALUES(`activation_code`);

INSERT INTO `preferences` (`user_id`) VALUES (101), (102)
ON DUPLICATE KEY UPDATE `user_id` = `user_id`;

-- Add a test course
INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(1, 1, 'Test Kurs', 'Ein Testkurs für Entwicklung')
ON DUPLICATE KEY UPDATE `title` = 'Test Kurs';

-- Wiederverwendbare Kurs-Aktivierungscodes zum Testen des Beitritts-Flows.
-- Jeder Code vergibt eine Rolle: 'kurs001' macht zum Studierenden, 'tutor001'
-- zum Tutor desselben Kurses. Mit einem Code kann:
-- ein neuer Account erstellt
-- ODER
-- ein bereits eingeloggter Nutzer dem Kurs zusätzlich beitreten
INSERT INTO `course_activation_code` (`id`, `course_id`, `code`, `role`) VALUES
(1, 1, 'kurs001', 'student'),
(2, 1, 'tutor001', 'tutor')
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `role` = VALUES(`role`);

-- Dev-User (id 1) als Besitzer/Lehrender in seinen Kurs eintragen
INSERT INTO `course_membership` (`user_id`, `course_id`, `role`) VALUES
(1, 1, 'prof')
ON DUPLICATE KEY UPDATE `role` = VALUES(`role`);

INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(2, 1, 'EiP', 'Einführung in die Programmierung'),
(3, 1, 'Algo I', 'Algorithmen und Datenstrukturen'),
(4, 1, 'Analysis', 'Analysis I')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `description` = VALUES(`description`);

INSERT INTO `course_membership` (`user_id`, `course_id`, `role`) VALUES
(1, 2, 'student'),
(1, 3, 'tutor')
ON DUPLICATE KEY UPDATE `role` = VALUES(`role`);

INSERT INTO `course_activation_code` (`id`, `course_id`, `code`, `role`) VALUES
(3, 2, 'eip001', 'student'),
(4, 3, 'algo001', 'student'),
(5, 4, 'ana001', 'tutor')
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `role` = VALUES(`role`);

INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(5, 'Analysis Test-Blatt', 3)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `course_id` = VALUES(`course_id`);

INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(30, 5, 'Aufgabe 1', 'Berechnen Sie den Grenzwert der Folge a_n = 1/n für n gegen unendlich.', 'Der Grenzwert ist 0.'),
(31, 5, 'Aufgabe 2', 'Zeigen Sie, dass die Reihe sum 1/n^2 konvergiert.', 'Konvergiert (Basler Problem, Grenzwert pi^2/6).'),
(32, 5, 'Aufgabe 3', 'Bestimmen Sie die Ableitung von f(x) = x^2.', 'f''(x) = 2x.')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Add a test exercise sheet (gehört zu EiP, Kurs 2)
INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(1, 'Übungsblatt 1', 2)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `course_id` = VALUES(`course_id`);

-- Add test exercises
INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(1, 1, 'Aufgabe 1', 'Beschreibung Aufgabe 1', 'Lösung 1'),
(2, 1, 'Aufgabe 2', 'Beschreibung Aufgabe 2', 'Lösung 2'),
(3, 1, 'Aufgabe 3', 'Beschreibung Aufgabe 3', 'Lösung 3')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Add study_log entries for multiple weeks (for testing weekly overview)
-- Current week (assuming today's date, entries will be relative)
-- We use DATE_SUB to create entries relative to current date

-- Clear existing test data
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

-- Blatt 2 and Blatt 3 test data (gehören zu EiP, Kurs 2)
INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(2, 'Übungsblatt 2', 2),
(3, 'Übungsblatt 3', 2)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `course_id` = VALUES(`course_id`);

INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(10, 2, 'Aufgabe 1', 'Beschreibung Aufgabe 1 (Blatt 2)', 'Lösung 1'),
(11, 2, 'Aufgabe 2', 'Beschreibung Aufgabe 2 (Blatt 2)', 'Lösung 2'),
(12, 2, 'Aufgabe 3', 'Beschreibung Aufgabe 3 (Blatt 2)', 'Lösung 3'),
(20, 3, 'Aufgabe 1', 'Beschreibung Aufgabe 1 (Blatt 3)', 'Lösung 1'),
(21, 3, 'Aufgabe 2', 'Beschreibung Aufgabe 2 (Blatt 3)', 'Lösung 2'),
(22, 3, 'Aufgabe 3', 'Beschreibung Aufgabe 3 (Blatt 3)', 'Lösung 3')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Study logs for Blatt 2 (last week)
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 10, 2, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY) + INTERVAL 9 HOUR + INTERVAL 30 MINUTE, 1800),
(1, 11, 2, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 6 DAY) + INTERVAL 14 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 6 DAY) + INTERVAL 14 HOUR + INTERVAL 45 MINUTE, 2700),
(1, 12, 2, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 5 DAY) + INTERVAL 10 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 5 DAY) + INTERVAL 10 HOUR + INTERVAL 20 MINUTE, 1200);

-- Study logs for Blatt 3 (2 weeks ago)
INSERT INTO `study_log` (`student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 20, 3, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 14 DAY) + INTERVAL 11 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 14 DAY) + INTERVAL 11 HOUR + INTERVAL 60 MINUTE, 3600),
(1, 21, 3, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 13 DAY) + INTERVAL 15 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 13 DAY) + INTERVAL 15 HOUR + INTERVAL 20 MINUTE, 1500),
(1, 22, 3, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 12 DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 12 DAY) + INTERVAL 9 HOUR + INTERVAL 40 MINUTE, 2400);

-- Exercise logs (mood ratings) for Blatt 2
INSERT INTO `exercise_log` (`student_id`, `exercise_id`, `correct`, `answers`, `notes`) VALUES
(1, 10, 1, '{"mood": {"name": "gut", "color": "green", "meaning": "Gut"}}', ''),
(1, 11, 1, '{"mood": {"name": "perfekt", "color": "teal", "meaning": "Sehr gut / Alles klar"}}', ''),
(1, 12, 0, '{"mood": {"name": "normal", "color": "yellow", "meaning": "Befriedigend / Einige Herausforderungen"}}', '')
ON DUPLICATE KEY UPDATE `answers` = VALUES(`answers`);

-- Exercise logs (mood ratings) for Blatt 3
INSERT INTO `exercise_log` (`student_id`, `exercise_id`, `correct`, `answers`, `notes`) VALUES
(1, 20, 1, '{"mood": {"name": "perfekt", "color": "teal", "meaning": "Sehr gut / Alles klar"}}', ''),
(1, 21, 0, '{"mood": {"name": "schlecht", "color": "amber", "meaning": "Ausreichend / Großteil geschafft"}}', ''),
(1, 22, 1, '{"mood": {"name": "gut", "color": "green", "meaning": "Gut"}}', '')
ON DUPLICATE KEY UPDATE `answers` = VALUES(`answers`);

-- ============================================================================
-- Demo-Kurs (read-only Vorschau) fuer Nutzer, die sich OHNE Aktivierungscode
-- registrieren. Neue code-lose Nutzer werden diesem Kurs als 'student'
-- zugeordnet, damit sie sehen, wie die App aussieht. Feste id (900) wird im
-- Code als DEMO_COURSE_ID referenziert (utils/constants.ts).
-- ============================================================================
INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(900, 1, 'Demo-Kurs', 'Beispielkurs zur Vorschau. Geben Sie in Ihrem Profil einen Aktivierungscode ein, um einem echten Kurs oder einer Studie beizutreten.')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `description` = VALUES(`description`);

INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(900, 'Demo-Übungsblatt', 900)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `course_id` = VALUES(`course_id`);

INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(900, 900, 'Demo-Aufgabe 1', 'Dies ist eine Beispielaufgabe im Demo-Kurs.', 'Beispiellösung 1.'),
(901, 900, 'Demo-Aufgabe 2', 'Noch eine Beispielaufgabe zur Vorschau.', 'Beispiellösung 2.')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- ============================================================================
-- Demo-Studie + Aktivierungscode zum Testen des Studien-Beitritts-Flows.
-- Mit 'study001' kann ein neuer Account erstellt ODER ein eingeloggter Nutzer
-- der Studie beitreten (analog zu den Kurs-Codes).
-- ============================================================================
INSERT INTO `study` (`id`, `owner_id`, `title`, `description`) VALUES
(1, 1, 'Demo-Studie', 'Eine Beispielstudie zum Testen des Studien-Beitritts.')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `description` = VALUES(`description`);

INSERT INTO `study_activation_code` (`id`, `study_id`, `code`, `role`) VALUES
(1, 1, 'study001', 'participant')
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `role` = VALUES(`role`);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
