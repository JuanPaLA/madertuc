<?php /** @noinspection ALL */

namespace OPTIMIZER\Api\core\orders\infrastructure;

use OPTIMIZER\Api\core\orders\domain\Border;
use OPTIMIZER\Api\core\orders\domain\Edge;
use OPTIMIZER\Api\core\orders\domain\EdgeBanding;
use OPTIMIZER\Api\core\orders\domain\Grain;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\Orders;
use OPTIMIZER\Api\core\orders\domain\ProjectConfig;
use OPTIMIZER\Api\core\orders\domain\Row;

class WPDBOrders implements Orders {

    private \wpdb $wpdb;
    private string $order_table = 'madertuc_orders_details';
    private string $rows_table = 'madertuc_orders_rows';

    public function __construct() {
        global $wpdb;
        $this->wpdb = $wpdb;
    }

    public function nextOrderId(): int {
        $query  = " -- noinspection SqlDialectInspectionForFile
			SELECT MAX(id) as id FROM {$this->order_table}
		";

        $record = $this->wpdb->get_row( $query );

        if ( empty( $record ) ) return 1;

        return $record->id + 1;
    }

    public function nextRowId(): int {
        $query  = " -- noinspection SqlDialectInspectionForFile
			SELECT MAX(id) as id FROM {$this->rows_table}
		";

        $record = $this->wpdb->get_row( $query );

        if ( empty( $record ) ) return 1;

        return $record->id + 1;
    }

    public function create(Order $order): int {
        try {
            $this->wpdb->query('START TRANSACTION');

            $this->wpdb->insert(
                $this->order_table,
                [
                    'id' => $order->getId(),
                    'project_name' => $order->getProjectName(),
                    'customer_name' => $order->getCustomerName(),
                    'customer_nid' => $order->getCustomerNID(),
                    'customer_email' => $order->getCustomerEmail(),
                    'config' => json_encode($order->config),
                    'created_at' => $order->getCreatedAt()->format('Y-m-d H:i:s'),
                    'updated_at' => $order->getUpdatedAt()->format('Y-m-d H:i:s'),
                ]
            );

            if ($this->wpdb->last_error) {
                throw new \Exception("Failed to insert order: " . $this->wpdb->last_error);
            }

            $this->createPieces($order);

            $this->wpdb->query('COMMIT');
            return $order->id;

        } catch (\Throwable $e) {
            $this->wpdb->query('ROLLBACK');
            throw $e;
        }
    }


    private function createPieces(Order $order): void {
        foreach ($order->rows as $row) {
            $borders = [];

            /** @var Border $borderGroup */
            foreach ($row->borders as $borderGroup) {
                foreach ($borderGroup as $border) {
                    if ($border instanceof Border) {
                        $borders[$border->getEdge()->value] = $border->getBanding()?->value ?? null;
                    }
                }
            }

            $this->wpdb->insert(
                $this->rows_table,
                [
                    'id' => $row->id,
                    'row_id' => $row->rowId,
                    'order_id' => $row->orderId,
                    'base' => $row->base,
                    'height' => $row->height,
                    'quantity' => $row->quantity,
                    'grain' => $row->grain->value,
                    'borders' => json_encode($row->borders),
                    'comments' => $row->comments,
                    'created_at' => (new \DateTime())->format('Y-m-d H:i:s'),
                    'updated_at' => (new \DateTime())->format('Y-m-d H:i:s')
                ],
                [
                    '%d', '%d', '%d', '%d', '%d', '%s', '%s', '%s', '%s', '%s'
                ]
            );
        }
    }

    public function getById(int $orderId): Order {
        $query = $this->wpdb->prepare(
            "SELECT * FROM {$this->order_table} WHERE id = %d LIMIT 1",
            $orderId
        );

        $record = $this->wpdb->get_row($query);

        if (!$record) throw new \RuntimeException("Order not found with ID: $orderId");

        $rowsQuery = $this->wpdb->prepare(
            "SELECT * FROM {$this->rows_table} WHERE order_id = %d",
            $orderId
        );

        $rows_reccords = $this->wpdb->get_results($rowsQuery);
        $rows = [];
        foreach ($rows_reccords as $row) {
            $borderData = json_decode($row->borders);
            $borders = [];

            foreach ($borderData as $borderItem) {
                $edgeEnum = Edge::fromString($borderItem->edge);
                $bandingEnum = EdgeBanding::fromString($borderItem->edgeBanding);

                $borders[] = new Border($edgeEnum, $bandingEnum);
            }

            $grainEnum = Grain::fromString($row->grain);

            $rows[] = Row::create(
                id: (int)$row->id,
                rowId: (int)$row->row_id,
                orderId: (int)$row->order_id,
                base: (int)$row->base,
                height: (int)$row->height,
                quantity: (int)$row->quantity,
                borders: $borders,
                grain: $grainEnum,
                comments: $row->comments
            );
        }

        $config_data = json_decode($record->config, true);

        $config = new ProjectConfig(boardType: $config_data['boardType'], narrowBanding: $config_data['narrowBanding'], broadBanding: $config_data['broadBanding'] );

        return new Order(
            id: (int)$record->id,
            projectName: $record->project_name,
            customerName: $record->customer_name,
            customerNID: $record->customer_nid,
            customerEmail: $record->customer_email,
            createdAt: new \DateTime($record->created_at),
            updatedAt: new \DateTime($record->updated_at),
            rows: $rows,
            config: $config
        );
    }

	public function delete(int $orderId): void {
		try {
			$this->wpdb->query('START TRANSACTION');

			// Delete all rows (pieces) belonging to this order
			$deleted_rows = $this->wpdb->delete(
				$this->rows_table,
				[ 'order_id' => $orderId ],
				[ '%d' ]
			);

			if ($this->wpdb->last_error) {
				throw new \Exception("Failed to delete order rows: " . $this->wpdb->last_error);
			}

			// Delete the order itself
			$deleted_order = $this->wpdb->delete(
				$this->order_table,
				[ 'id' => $orderId ],
				[ '%d' ]
			);

			if ($this->wpdb->last_error) {
				throw new \Exception("Failed to delete order: " . $this->wpdb->last_error);
			}

			$this->wpdb->query('COMMIT');
		} catch (\Throwable $e) {
			$this->wpdb->query('ROLLBACK');
			throw $e;
		}
	}

	public function update(Order $order): int {
		try {
			$this->wpdb->query('START TRANSACTION');

			$result = $this->wpdb->update(
				$this->order_table,
				[
					'project_name'  => $order->getProjectName(),
					'customer_name' => $order->getCustomerName(),
					'customer_nid'  => $order->getCustomerNID(),
					'customer_email'=> $order->getCustomerEmail(),
					'config'        => json_encode($order->config),
					'updated_at'    => $order->getUpdatedAt()->format('Y-m-d H:i:s'),
				],
				[
					'id' => $order->getId(),
				],
				[
					'%s', '%s', '%s', '%s', '%s', '%s',
				],
				[
					'%d',
				]
			);

			if ($this->wpdb->last_error) {
				throw new \Exception("Failed to update order: " . $this->wpdb->last_error);
			}

			// Delete all existing rows for this order (reset)
			$this->wpdb->delete(
				$this->rows_table,
				[ 'order_id' => $order->getId() ],
				[ '%d' ]
			);

			if ($this->wpdb->last_error) {
				throw new \Exception("Failed to delete previous order rows: " . $this->wpdb->last_error);
			}

			// Re-insert all new rows (pieces)
			$this->createPieces($order);

			$this->wpdb->query('COMMIT');
			return $order->getId();

		} catch (\Throwable $e) {
			$this->wpdb->query('ROLLBACK');
			throw $e;
		}
	}

}