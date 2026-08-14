-- --------------------------------------------------------
-- PAOLA - Studien-Setup (init-db.sql)
--
-- Sauberes Setup fuer das Studien-Deployment: vollstaendiges Schema plus ein
-- initialer Satz echter Kurse mit Beitritts-Codes. KEINE Testdaten (keine
-- Study-Logs, Mock-Aufgaben, Demo-Kurse/-Studien).
--
-- Die vorige Entwicklungsversion inkl. Testdaten liegt als init-db-dev.sql bei.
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Einrichten von unterschiedlichen Kursen mit owner_id (lehrender), Titel der Veranstaltung und Beschreibung';

-- Exportiere Struktur von Tabelle testdb.exercise
CREATE TABLE IF NOT EXISTS `exercise` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sheet_id` int(11) NOT NULL,
  `title` tinytext NOT NULL,
  `description` text NOT NULL,
  `solution` text NOT NULL,
  `position` int(11) NOT NULL DEFAULT 0 COMMENT 'Reihenfolge der Aufgaben auf dem Blatt (in /teach änderbar)',
  PRIMARY KEY (`id`),
  KEY `sheet_id` (`sheet_id`),
  CONSTRAINT `exercise_ibfk_1` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Exportiere Struktur von Tabelle testdb.survey
CREATE TABLE IF NOT EXISTS `survey` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `survey_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `code` int(6) DEFAULT NULL,
  `active` tinyint(6) NOT NULL DEFAULT 0 COMMENT '1 =active 0=inactice',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Exportiere Struktur von Tabelle testdb.survey_questions
CREATE TABLE IF NOT EXISTS `survey_questions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `survey_id` int(11) NOT NULL DEFAULT 0,
  `survey_name` varchar(255) NOT NULL,
  `question_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL DEFAULT '{"type":"comment","name":"suggestions","title":"Haben Sie Vorschläge zur Verbesserung?"}',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  `share_scope` enum('course','staff') NOT NULL DEFAULT 'course' COMMENT 'nur relevant wenn is_public=1: sichtbar fuer den ganzen Kurs oder nur fuer Lehrende/Tutoren',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sheet_id` (`sheet_id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `tasks_ibfk_course` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Upvotes auf öffentliche offene Fragen. Nur öffentliche (is_public = 1) Fragen
-- sind für andere Studierende des Kurses sichtbar und damit abstimmbar.
-- Eine Stimme pro Nutzer und Frage (UNIQUE); erneutes Klicken löscht die Zeile.
CREATE TABLE IF NOT EXISTS `task_vote` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_task_user` (`task_id`,`user_id`),
  KEY `task_id` (`task_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `task_vote_ibfk_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `task_vote_ibfk_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Exportiere Struktur von Tabelle testdb.user
CREATE TABLE IF NOT EXISTS `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sso_id` varchar(255) DEFAULT NULL,
  `nickname` varchar(255) NOT NULL DEFAULT 'User',
  `is_tutor` int(1) NOT NULL DEFAULT 1 COMMENT 'Gibt an ob es ein Student ist (1) oder ein Tutor (2) oder Lehrender/Admin (0)',
  `activation_code` varchar(16) DEFAULT NULL,
  `code_used` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 wenn der Aktivierungscode bereits zum Erstellen eines Kontos verwendet wurde',
  `username` varchar(64) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `deletion_requested_at` timestamp NULL DEFAULT NULL COMMENT 'Zeitpunkt einer Datenlöschungs-Anfrage des Nutzers; NULL = keine Anfrage',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_activation_code` (`activation_code`),
  UNIQUE KEY `unique_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Nutzerstammdaten';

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

-- Exportiere Struktur von Tabelle testdb.goal
CREATE TABLE IF NOT EXISTS `goal` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `course_id` int(11) DEFAULT NULL COMMENT 'optionale Zuordnung zu einem Kurs (NULL = kursübergreifend)',
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` text NOT NULL,
  `position` int(11) NOT NULL DEFAULT 0 COMMENT 'Vom Nutzer definierte reihenfolge der ziel karten',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT 'gesetzt, wenn das Ziel abgehakt wurde (NULL = offen)',
  `due_date` date DEFAULT NULL COMMENT 'optionales Fälligkeitsdatum des Ziels (NULL = kein Datum)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `goal_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `goal_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Exportiere Struktur von Tabelle testdb.milestone
-- Ein Ziel (z.B. "Kurs bestehen") hat mehrere abhakbare Meilensteine. Der
-- Abschluss des Ziels wird aus den Meilensteinen abgeleitet, daher wird
-- goal.completed_at nicht mehr genutzt.
CREATE TABLE IF NOT EXISTS `milestone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `goal_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `position` int(11) NOT NULL DEFAULT 0 COMMENT 'Reihenfolge der Meilensteine innerhalb eines Ziels',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT 'gesetzt, wenn der Meilenstein abgehakt wurde (NULL = offen)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `goal_id` (`goal_id`),
  CONSTRAINT `milestone_ibfk_1` FOREIGN KEY (`goal_id`) REFERENCES `goal` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Begruendungen zu Datenloeschungs-Anfragen. Pro Anfrage entsteht eine Zeile;
-- `reasons` enthaelt die angekreuzten Gruende als kommaseparierte Keys
-- (z.B. 'privacy,not_useful'), `comment` den optionalen Freitext.
CREATE TABLE IF NOT EXISTS `deletion_reason` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `reasons` varchar(255) NOT NULL DEFAULT '' COMMENT 'kommaseparierte Keys der angekreuzten Gruende',
  `comment` text DEFAULT NULL COMMENT 'freie Begruendung des Nutzers',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `deletion_reason_ibfk_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Gruende fuer Datenloeschungs-Anfragen';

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

-- ============================================================================
-- BASISDATEN (Studien-Setup, ohne Testdaten)
-- ============================================================================

-- Instructor-/Owner-Konto. In der lokalen Entwicklung ist dies zugleich die
-- Auth-Fallback-Identitaet (sso_id 'armin5e'); fuer den Produktiv-/SSO-Betrieb
-- entsprechend anpassen. is_tutor = 0 => Lehrende/Admin.
INSERT INTO `user` (`id`, `sso_id`, `nickname`, `is_tutor`) VALUES
(1, 'sso-id', 'User', 0)
ON DUPLICATE KEY UPDATE `sso_id` = VALUES(`sso_id`), `nickname` = VALUES(`nickname`), `is_tutor` = VALUES(`is_tutor`);

INSERT INTO `preferences` (`user_id`) VALUES (1)
ON DUPLICATE KEY UPDATE `user_id` = `user_id`;

-- Initialer Satz echter Kurse. Der Instructor (user 1) ist Besitzer und legt
-- Uebungsblaetter/Aufgaben ueber die Teach-UI an. Weitere Kurse koennen dort
-- oder durch Ergaenzen dieser Liste hinzugefuegt werden.
INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(1, 1, 'EiP',      'Einführung in die Programmierung'),
(2, 1, 'Algo I',   'Algorithmen und Datenstrukturen'),
(3, 1, 'Analysis', 'Analysis I')
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `description` = VALUES(`description`);

-- Instructor als Mitglied (Rolle 'prof') in allen Kursen, damit sie in seiner
-- Kursauswahl (CourseSwitcher) erscheinen.
INSERT INTO `course_membership` (`user_id`, `course_id`, `role`) VALUES
(1, 1, 'prof'),
(1, 2, 'prof'),
(1, 3, 'prof')
ON DUPLICATE KEY UPDATE `role` = VALUES(`role`);

-- Wiederverwendbare Beitritts-Codes fuer Studierende. Ein Code kann ein neues
-- Konto erstellen ODER ein bereits eingeloggtes Konto zusaetzlich in den Kurs
-- eintragen. Fuer weitere Rollen (tutor/prof/forsch) analoge Zeilen ergaenzen.
INSERT INTO `course_activation_code` (`id`, `course_id`, `code`, `role`) VALUES
(1, 1, 'eip001',  'student'),
(2, 2, 'algo001', 'student'),
(3, 3, 'ana001',  'student')
ON DUPLICATE KEY UPDATE `code` = VALUES(`code`), `role` = VALUES(`role`);

-- Feedback-Umfrage (App-Konfiguration, von der Feedback-Funktion gelesen).
INSERT INTO `survey` (`id`, `survey_name`, `description`, `active`) VALUES
(2, 'Paola Feedback', 'Please rate the application.', 1)
ON DUPLICATE KEY UPDATE `survey_name` = VALUES(`survey_name`), `description` = VALUES(`description`), `active` = VALUES(`active`);

INSERT INTO `survey_questions` (`survey_id`, `survey_name`, `question_json`) VALUES
(2, 'Paola Feedback', '{"type":"rating","name":"satisfaction","title":"How satisfied are you with the application?","minRateDescription":"Not at all","maxRateDescription":"Very"}'),
(2, 'Paola Feedback', '{"type":"comment","name":"improvements","title":"What can we improve?"}');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
