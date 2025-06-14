<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\createOrder;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\ProjectConfig;

class CreateOrderRequest {
    public function __construct(
        public readonly OrderDto $dto,
        public readonly ProjectConfig $config
    ) {
    }
}