<?php /** @noinspection ALL */

/** @noinspection SqlDialectInspection */

namespace OPTIMIZER\Api\core\orders\infrastructure;

use Exception;
use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\UnUsed;
use OPTIMIZER\Api\core\orders\domain\Used;

class WPDBOptimizations implements Optimizations {
    private \wpdb $wpdb;
    private string $table = 'madertuc_orders_optimizations';

    public function __construct() {
        global $wpdb;
        $this->wpdb = $wpdb;
    }

    public function nextId(): int {
        $query = "SELECT MAX(id) AS id FROM {$this->table}";
        $record = $this->wpdb->get_row($query);

        if (empty($record) || $record->id === null) {
            return 1;
        }

        return (int)$record->id + 1;
    }

    public function create(Optimization $optimization): int {
        try {
            $id = $this->nextId();

            $usedJson = json_encode($optimization->used);
            $unusedJson = json_encode($optimization->unUsed);
            $renderJson = json_encode($optimization->render);

            $result = $this->wpdb->insert(
                $this->table,
                [
                    'id' => $id,
                    'order_id' => $optimization->orderId,
                    'used' => $usedJson,
                    'unused' => $unusedJson,
                    'render' => $renderJson,
                    'created_at' => (new \DateTime())->format('Y-m-d H:i:s'),
                    'updated_at' => (new \DateTime())->format('Y-m-d H:i:s'),
                ],
                [
                    '%d', // id
                    '%d', // order_id
                    '%s', // used
                    '%s', // unused
                    '%s', // render
                    '%s', // created_at
                    '%s', // updated_at
                ]
            );

            if ($result === false || $this->wpdb->last_error) {
                throw new Exception("Failed to insert optimization: " . $this->wpdb->last_error);
            }

            return $id;

        } catch (\Throwable $e) {
            // Depending on your context, you might want to log this or rethrow
            throw $e;
        }
    }

    public function getByOrderId(int $orderId, array $cutItems): Optimization {
        $query = $this->wpdb->prepare(
            "SELECT * FROM {$this->table} WHERE order_id = %d LIMIT 1",
            $orderId
        );

        $row = $this->wpdb->get_row($query);

        if (!$row) {
            throw new \RuntimeException("Optimization not found for order_id: $orderId");
        }

        $used = json_decode($row->used, true);
        $unused = json_decode($row->unused, true);
        $render = json_decode($row->render, true);

        $usedObjects = array_map(fn($u) =>
        new Used(
            $u['itemId'],
            $u['panelId'],
            $u['rotate'],
            $u['x'],
            $u['y']
        ), $used
        );

        $unusedObjects = array_map(fn($u) =>
        new UnUsed(
            $u['height'],
            $u['width'],
            $u['panelId'],
            $u['x'],
            $u['y']
        ), $unused
        );

        return new Optimization(
            id: (int)$row->id,
            orderId: (int)$row->order_id,
            unUsed: $unusedObjects,
            used: $usedObjects,
            render: $render,
            cutItems: $cutItems
        );
    }

	public function delete(int $orderId): void {
		try {
			$deleted = $this->wpdb->delete(
				$this->table,
				[ 'order_id' => $orderId ],
				[ '%d' ]
			);

			if ($this->wpdb->last_error) {
				throw new \Exception("Failed to delete optimization(s): " . $this->wpdb->last_error);
			}
		} catch (\Throwable $e) {
			throw $e;
		}
	}

	public function update(Optimization $optimization): int {
		try {
			// Prepare the JSON fields
			$usedJson   = json_encode($optimization->used);
			$unusedJson = json_encode($optimization->unUsed);
			$renderJson = json_encode($optimization->render);

			// Update the record by order_id (assuming 1:1 order_id to optimization)
			$result = $this->wpdb->update(
				$this->table,
				[
					'used'       => $usedJson,
					'unused'     => $unusedJson,
					'render'     => $renderJson,
					'updated_at' => (new \DateTime())->format('Y-m-d H:i:s'),
				],
				[
					'order_id' => $optimization->orderId,
				],
				[
					'%s', // used
					'%s', // unused
					'%s', // render
					'%s', // updated_at
				],
				[
					'%d', // order_id
				]
			);

			if ($result === false || $this->wpdb->last_error) {
				throw new Exception("Failed to update optimization: " . $this->wpdb->last_error);
			}
			// Optionally, fetch the updated id (if you want to always return optimization id)
			$row = $this->wpdb->get_row(
				$this->wpdb->prepare("SELECT id FROM {$this->table} WHERE order_id = %d LIMIT 1", $optimization->orderId)
			);
			if (!$row) {
				throw new Exception("Updated optimization not found for order_id: " . $optimization->orderId);
			}
			return (int)$row->id;

		} catch (\Throwable $e) {
			throw $e;
		}
	}

}
