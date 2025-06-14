-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 14, 2025 at 09:49 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `madertuc`
--

-- --------------------------------------------------------

--
-- Table structure for table `madertuc_orders_optimizations`
--

CREATE TABLE `madertuc_orders_optimizations` (
                                                 `id` int(10) UNSIGNED NOT NULL,
                                                 `order_id` int(10) UNSIGNED NOT NULL,
                                                 `used` longtext NOT NULL COMMENT 'JSON array of Used items',
                                                 `unused` longtext NOT NULL COMMENT 'JSON array of UnUsed items',
                                                 `render` longtext NOT NULL COMMENT 'JSON object with panel_id => SVG content',
                                                 `created_at` datetime NOT NULL DEFAULT current_timestamp(),
                                                 `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `madertuc_orders_optimizations`
--
ALTER TABLE `madertuc_orders_optimizations`
    ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_order_id` (`order_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `madertuc_orders_optimizations`
--
ALTER TABLE `madertuc_orders_optimizations`
    MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `madertuc_orders_optimizations`
--
ALTER TABLE `madertuc_orders_optimizations`
    ADD CONSTRAINT `fk_optimization_order` FOREIGN KEY (`order_id`) REFERENCES `madertuc_orders_details` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
