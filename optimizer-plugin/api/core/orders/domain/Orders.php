<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface Orders {
    public function nextOrderId(): int;
    public function nextRowId(): int;
    public function create(Order $order): int;
    public function getById(int $orderId): Order;
}