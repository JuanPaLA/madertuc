<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\getOrderData;

use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\Order;

class OrderData {
    /**
     * @param Order $order
     * @param Optimization $optimization
     */
    public function __construct(
        public readonly Order $order,
        public readonly Optimization $optimization
    )
    {
    }
}