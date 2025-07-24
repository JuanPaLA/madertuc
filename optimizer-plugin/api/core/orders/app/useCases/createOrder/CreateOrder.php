<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\createOrder;

use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\OptimizationSettings;
use OPTIMIZER\Api\core\orders\domain\Optimizer;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\Orders;
use OPTIMIZER\Api\core\orders\domain\Row;

class CreateOrder {

    public function __construct(
        private readonly Orders    $orders,
        private readonly Optimizer $optimizer,
        private readonly Optimizations $optimizations
    ) {

    }

    public function execute(CreateOrderRequest $request): CreateOrderResponse {
        /** @var Row[] $rows */
        $rows = [];
        $orderId = $this->orders->nextOrderId();
        $nextPanelBatchId = $this->orders->nextRowId();
        foreach ($request->dto->rows as $row) {
            $row = Row::fromDto(rowDto: $row, orderId: $orderId, id: $nextPanelBatchId);
            $nextPanelBatchId++;
            $rows[] = $row;
        }

        $order = Order::fromOrderDto($request->dto, $orderId, $rows, $request->config);

        $optimization = $this->optimizer->calculate(settings: new OptimizationSettings(), rows: $rows, orderId: $orderId, optimizationId: $this->optimizations->nextId());

        $this->orders->create($order);

        $this->optimizations->create($optimization);

        return new CreateOrderResponse($rows, $orderId, $optimization);
    }
}