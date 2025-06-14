-- Create orders table
CREATE TABLE `madertuc_orders_details` (
                                           `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                                           `project_name` VARCHAR(255) NOT NULL,
                                           `customer_nid` VARCHAR(255) NOT NULL,
                                           `customer_name` VARCHAR(255) NOT NULL,
                                           `customer_email` VARCHAR(255) NOT NULL,
                                           `config` VARCHAR(1000) NULL COMMENT 'Encoded associative array of board and banding types',
                                           `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                           `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                           PRIMARY KEY (`id`),
                                           INDEX `idx_customer_email` (`customer_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;