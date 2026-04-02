-- Migration: ist dafür da um fehlende Spalten in der Datenbank hinzuzufügen, die in früheren Migrationen vergessen wurden

-- 1. Add is_public column to tasks table
ALTER TABLE `tasks`
ADD COLUMN `is_public` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_deleted`;

-- 2. Add pdf_path column to exercise_sheet table
ALTER TABLE `exercise_sheet`
ADD COLUMN `pdf_path` VARCHAR(500) DEFAULT NULL AFTER `valid_until`;

-- 3. Create survey_codes table
CREATE TABLE IF NOT EXISTS `survey_codes` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `survey_id` INT(11) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `survey_id` (`survey_id`),
  CONSTRAINT `survey_codes_ibfk_1` FOREIGN KEY (`survey_id`) REFERENCES `survey` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--4. sheet id muss noch in tasks sein
ALTER TABLE tasks ADD COLUMN sheet_id INT NULL, ADD FOREIGN KEY (sheet_id) REFERENCES exercise_sheet(id) ON DELETE CASCADE;

--5. title fuer tasks
ALTER TABLE tasks ADD COLUMN title VARCHAR(128) NOT NULL DEFAULT '' AFTER sheet_id;

--6. study_log sheet_id FK auf CASCADE setzen damit sheets geloescht werden koennen
ALTER TABLE study_log DROP FOREIGN KEY study_log_ibfk_3;
ALTER TABLE study_log ADD CONSTRAINT study_log_ibfk_3 FOREIGN KEY (sheet_id) REFERENCES exercise_sheet(id) ON DELETE CASCADE;
