<?php /** @noinspection SqlNoDataSourceInspection */

namespace OPTIMIZER\Migrations;

class MigrationRunner {
	private string $migrations_dir;
	private string $migrations_table;

	public function __construct() {
		global $wpdb;
		$this->migrations_table = 'madertuc_migrations';
		$this->migrations_dir = __DIR__ . '/scripts';
		$this->ensure_migrations_table();
	}

	private function ensure_migrations_table(): void {
		global $wpdb;
		require_once(ABSPATH . 'wp-admin/includes/upgrade.php');

		$sql = "CREATE TABLE IF NOT EXISTS {$this->migrations_table} (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            migration_file varchar(255) NOT NULL,
            checksum varchar(32) NOT NULL,
            executed_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) {$wpdb->get_charset_collate()};";

		dbDelta($sql);
	}

	public function run(): void {
		global $wpdb;
		require_once(ABSPATH . 'wp-admin/includes/upgrade.php');

		$migration_files = glob($this->migrations_dir . '/*.sql');
		sort($migration_files);

		foreach ($migration_files as $file) {
			$filename = basename($file);
			$checksum = md5_file($file); // Compute checksum of the file

			$this->validate_migration($filename, $checksum);

			if (!$this->is_migration_executed($filename, $checksum)) {
				$sql = file_get_contents($file);

				dbDelta($sql);

				$wpdb->insert(
					$this->migrations_table,
					[
						'migration_file' => $filename,
						'checksum' => $checksum,
					]
				);
			}
		}
	}

	private function is_migration_executed(string $filename, string $checksum): bool {
		global $wpdb;

		$result = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT id, checksum FROM {$this->migrations_table} WHERE migration_file = %s",
				$filename
			)
		);

		return $result->checksum === $checksum;
	}

	/**
	 * @throws \Exception
	 */
	private function validate_migration(string $filename, string $checksum): void {
		global $wpdb;

		$result = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT checksum FROM {$this->migrations_table} WHERE migration_file = %s",
				$filename
			)
		);

		if ($result) {
			if ($result->checksum !== $checksum) {
				throw new \Exception(
					"Integrity check failed for migration file {$filename}. The file has been altered after execution."
				);
			}
		}
	}
}