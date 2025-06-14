-- Create cut_items table with borders stored as encoded string
CREATE TABLE `madertuc_order_cuts` (
                                      `id` VARCHAR(255) NOT NULL COMMENT 'Composite ID format: {orderId}-{rowId}-{index}',
                                      `order_id` INT UNSIGNED NOT NULL,
                                      `row_id` INT UNSIGNED NOT NULL,
                                      `width` INT NOT NULL,
                                      `height` INT NOT NULL,
                                      `can_rotate` BOOLEAN NOT NULL DEFAULT FALSE,
                                      `borders` VARCHAR(1000) NULL COMMENT 'Encoded associative array of edges and their values',
                                      `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                      `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                      PRIMARY KEY (`id`),
                                      INDEX `idx_order_id` (`order_id`),
                                      INDEX `idx_row_id` (`row_id`),
                                      CONSTRAINT `fk_cutitem_order` FOREIGN KEY (`order_id`)
                                          REFERENCES `madertuc_orders_details` (`id`)
                                          ON DELETE CASCADE,
                                      CONSTRAINT `fk_cutitem_row` FOREIGN KEY (`row_id`)
                                          REFERENCES `madertuc_orders_rows` (`id`)
                                          ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
