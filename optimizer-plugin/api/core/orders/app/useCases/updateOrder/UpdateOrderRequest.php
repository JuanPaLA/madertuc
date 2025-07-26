<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\updateOrder;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\ProjectConfig;

class UpdateOrderRequest {
	public function __construct(
		public readonly int $orderId,
		public readonly OrderDto $dto,
		public readonly ProjectConfig $config
	) {
	}
}