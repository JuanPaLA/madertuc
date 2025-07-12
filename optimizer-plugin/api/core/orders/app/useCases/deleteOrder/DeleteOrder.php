<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\deleteOrder;

use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\Orders;

class DeleteOrder {
	public function __construct(
		private readonly Orders $orders,
		private readonly Optimizations $optimizations
	) {
	}

	/**
	 * @throws \Throwable
	 */
	public function execute( int $orderId ): void {
		$this->orders->delete($orderId);
		$this->optimizations->delete($orderId);
	}
}