<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\updateOrder;

use http\Exception;
use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\OptimizationSettings;
use OPTIMIZER\Api\core\orders\domain\Optimizer;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\Orders;
use OPTIMIZER\Api\core\orders\domain\Row;

class UpdateOrder {

	public function __construct(
		private readonly Orders    $orders,
		private readonly Optimizer $optimizer,
		private readonly Optimizations $optimizations
	) {

	}

	public function execute(UpdateOrderRequest $request  ): UpdateOrderResponse {
		/** @var Row[] $rows */
		$rows = [];
		$orderId = $request->orderId;
		$nextPanelBatchId = $this->orders->nextRowId();
		foreach ($request->dto->rows as $row) {
			$row = Row::fromDto(rowDto: $row, orderId: $orderId, id: $nextPanelBatchId);
			$nextPanelBatchId++;
			$rows[] = $row;
		}

		$order = Order::fromOrderDto($request->dto, $orderId, $rows, $request->config);

		$prevOptimization = $this->optimizations->getByOrderId($orderId, $order->cutItems);

		$optimization = $this->optimizer->calculate(settings: new OptimizationSettings(), rows: $rows, orderId: $orderId, optimizationId: $prevOptimization->id);

		$this->orders->update($order);

		$this->optimizations->update($optimization);

		return new UpdateOrderResponse($orderId);
	}
}