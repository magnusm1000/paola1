-- phpMyAdmin SQL Dump
-- version 4.9.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Sep 01, 2024 at 12:29 PM
-- Server version: 10.4.31-MariaDB-1:10.4.31+maria~ubu1804
-- PHP Version: 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `seas`
--

-- --------------------------------------------------------

--
-- Table structure for table `course`
--

CREATE TABLE `course` (
  `id` int(11) NOT NULL,
  `owner_id` int(11) NOT NULL,
  `title` varchar(128) NOT NULL,
  `description` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `course`
--

INSERT INTO `course` (`id`, `owner_id`, `title`, `description`) VALUES
(1, 0, 'create Self Assessment Application', 'create CRUD Application for Teachers - add QR Generator - add dynamic Pages for assessment of study time - ...'),
(3, 0, 'SWS', 'Simeon Weigels Selbstexperimente'),
(4, 0, 'ABC', 'Alle besten Clowns'),
(5, 0, 'ABC', 'Alle besten Clowns'),
(6, 0, 'ABC', 'Alle besten Clowns');

-- --------------------------------------------------------

--
-- Table structure for table `exercise`
--

CREATE TABLE `exercise` (
  `id` int(11) NOT NULL,
  `sheet_id` int(11) NOT NULL,
  `title` tinytext NOT NULL,
  `description` text NOT NULL,
  `solution` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `exercise`
--

INSERT INTO `exercise` (`id`, `sheet_id`, `title`, `description`, `solution`) VALUES
(1, 3, 'Download', 'Add a download Button for the QR Code', 'get the QR Code from a backend API and hand it to the user as a .png / .svg / .jpg file download'),
(2, 3, 'Download', 'Add a download Button for the QR Code', 'get the QR Code from a backend API and hand it to the user as a .png / .svg / .jpg file download'),
(3, 3, 'Download', 'Add a download Button for the QR Code', 'get the QR Code from a backend API and hand it to the user as a .png / .svg / .jpg file download'),
(4, 3, 'Download', 'Add a download Button for the QR Code', 'get the QR Code from a backend API and hand it to the user as a .png / .svg / .jpg file download'),
(5, 3, 'Download', 'Add a download Button for the QR Code', 'get the QR Code from a backend API and hand it to the user as a .png / .svg / .jpg file download'),
(6, 3, 'Generate QR Code', 'with dynamic student view pages of sheets and exercises generate QR Codes pointing to just the right pages', 'Generate QR Codes with the data being domain.tld/slug/[id]'),
(7, 3, 'Haltbarkeitstests', 'Check the MHD', 'Das Mindesthaltbarkeitsdatum befindet sich am Tellerrand'),
(8, 2, 'Add Api for Creating Courses', 'blabla', '/api'),
(9, 2, 'Add Api for Creating Courses', 'blabla', '/api'),
(10, 2, 'Add Api for Creating Courses', 'blabla', '/api'),
(11, 2, 'Add Api for Creating Courses', 'blabla', '/api'),
(12, 2, 'Add Api for Creating Courses', 'blabla', '/api'),
(13, 3, 'Test', 'Test', 'Teset'),
(14, 3, 'Test', 'Test', 'Teset'),
(15, 3, 'Test', 'Test', 'Teset'),
(16, 3, 'Test', 'Test', 'Teset'),
(17, 4, 'Create and Read API for study_log', 'Add to API Endpoints that allow to\n1 - get study_log WHERE user_id AND exercise_id\n2 - INSERT study_log with user_id, exercise_id, start, end, duration', 'Don\'t forget to authenticate the user');

-- --------------------------------------------------------

--
-- Table structure for table `exercise_log`
--

CREATE TABLE `exercise_log` (
  `student_id` int(11) NOT NULL,
  `exercise_id` int(11) NOT NULL,
  `correct` tinyint(1) NOT NULL,
  `answers` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`answers`)),
  `notes` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `exercise_sheet`
--

CREATE TABLE `exercise_sheet` (
  `id` int(11) NOT NULL,
  `title` varchar(128) NOT NULL,
  `course_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `exercise_sheet`
--

INSERT INTO `exercise_sheet` (`id`, `title`, `course_id`) VALUES
(2, 'Add CRUD Application for Teachers', 1),
(3, 'Add QR Code Generator', 1),
(4, 'Add Page for Time Tracking', 1),
(5, 'Add Pages for Solution', 1),
(6, 'Add Pages for further Help', 1),
(7, 'Add Ranking', 1),
(8, 'Add Preferences', 1),
(12, 'Uberman', 3),
(13, 'test123', 3),
(14, 'Some Title', 1);

-- --------------------------------------------------------

--
-- Table structure for table `study_log`
--

CREATE TABLE `study_log` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `exercise_id` int(11) DEFAULT NULL,
  `sheet_id` int(11) NOT NULL,
  `start` datetime NOT NULL,
  `end` datetime NOT NULL,
  `duration` int(11) NOT NULL COMMENT 'seconds from start to end'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `study_log`
--

INSERT INTO `study_log` (`id`, `student_id`, `exercise_id`, `sheet_id`, `start`, `end`, `duration`) VALUES
(1, 1, 17, 4, '2024-08-12 16:31:25', '2024-08-12 16:31:25', 0),
(2, 1, 17, 4, '2024-08-12 16:45:46', '2024-08-12 16:45:51', 4),
(3, 1, 17, 4, '2024-08-13 15:08:29', '2024-08-13 15:08:50', 21),
(4, 1, 17, 4, '2024-08-13 15:54:04', '2024-08-13 15:56:07', 122),
(5, 1, 17, 4, '2024-08-13 15:56:56', '2024-08-13 15:57:00', 4),
(6, 1, 17, 4, '2024-08-13 16:05:36', '2024-08-13 16:07:00', 83),
(7, 1, 17, 4, '2024-08-13 16:09:47', '2024-08-13 16:09:58', 11),
(8, 1, 17, 4, '2024-08-13 16:24:55', '2024-08-13 16:25:04', 9),
(9, 1, 17, 4, '2024-08-18 12:35:09', '2024-08-18 12:35:12', 3),
(10, 1, 17, 4, '2024-08-20 09:42:20', '2024-08-20 09:42:35', 14),
(11, 1, 17, 4, '2024-08-20 09:42:40', '2024-08-20 09:42:51', 11),
(12, 1, 17, 4, '2024-08-27 10:06:24', '2024-08-27 10:07:35', 71),
(13, 1, 6, 3, '2024-08-27 12:07:55', '2024-08-27 12:08:14', 19);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `sso_id` varchar(255) NOT NULL,
  `nickname` tinytext NOT NULL,
  `preferences` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`preferences`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `sso_id`, `nickname`, `preferences`) VALUES
(0, '', 'lmu', '{}'),
(1, '', 'sim2builder', '{\r\n  \"darkmode\": true,\r\n  \"ranking\": true\r\n           }');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `course`
--
ALTER TABLE `course`
  ADD PRIMARY KEY (`id`),
  ADD KEY `owner_id` (`owner_id`),
  ADD KEY `owner_id_2` (`owner_id`);

--
-- Indexes for table `exercise`
--
ALTER TABLE `exercise`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sheet_id` (`sheet_id`);

--
-- Indexes for table `exercise_log`
--
ALTER TABLE `exercise_log`
  ADD PRIMARY KEY (`student_id`,`exercise_id`),
  ADD KEY `exercise_id` (`exercise_id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `exercise_sheet`
--
ALTER TABLE `exercise_sheet`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `study_log`
--
ALTER TABLE `study_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `exercise_id` (`exercise_id`),
  ADD KEY `sheet_id` (`sheet_id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `course`
--
ALTER TABLE `course`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `exercise`
--
ALTER TABLE `exercise`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `exercise_sheet`
--
ALTER TABLE `exercise_sheet`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `study_log`
--
ALTER TABLE `study_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `course`
--
ALTER TABLE `course`
  ADD CONSTRAINT `course_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `exercise`
--
ALTER TABLE `exercise`
  ADD CONSTRAINT `exercise_ibfk_1` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `exercise_log`
--
ALTER TABLE `exercise_log`
  ADD CONSTRAINT `exercise_log_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `exercise_log_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `exercise_sheet`
--
ALTER TABLE `exercise_sheet`
  ADD CONSTRAINT `exercise_sheet_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `study_log`
--
ALTER TABLE `study_log`
  ADD CONSTRAINT `study_log_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `study_log_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercise` (`id`) ON DELETE SET NULL ON UPDATE SET NULL,
  ADD CONSTRAINT `study_log_ibfk_3` FOREIGN KEY (`sheet_id`) REFERENCES `exercise_sheet` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
