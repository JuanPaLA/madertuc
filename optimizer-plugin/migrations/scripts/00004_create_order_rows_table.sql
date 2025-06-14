-- Create pieces table with borders stored as encoded string
CREATE TABLE `madertuc_orders_rows` (
                                          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                                          `row_id` INT UNSIGNED NOT NULL,
                                          `order_id` INT UNSIGNED NOT NULL,
                                          `base` INT NOT NULL,
                                          `height` INT NOT NULL,
                                          `quantity` INT NOT NULL,
                                          `grain` ENUM('HORIZONTAL', 'VERTICAL', 'NONE') NOT NULL DEFAULT 'NONE',
                                          `borders` VARCHAR(1000) NULL COMMENT 'Encoded associative array of edges and their values',
                                          `comments` TEXT NULL,
                                          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                          `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                          PRIMARY KEY (`id`),
                                          INDEX `idx_order_id` (`order_id`),
                                          CONSTRAINT `fk_piece_order` FOREIGN KEY (`order_id`)
                                              REFERENCES `madertuc_orders_details` (`id`)
                                              ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;