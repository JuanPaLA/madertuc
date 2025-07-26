<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\updateOrder;

class UpdateOrderResponse {
	public function __construct(
		public readonly int $orderId
	) {
	}
}