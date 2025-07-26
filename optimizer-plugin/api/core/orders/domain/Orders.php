<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface Orders {
    public function nextOrderId(): int;
    public function nextRowId(): int;
    public function create(Order $order): int;
    public function getById(int $orderId): Order;
	/**
	 * Deletes an order and its rows.
	 *
	 * @param int $orderId
	 * @throws \Throwable on DB failure or order not found
	 */
	public function delete( int $orderId ): void;

	public function update( Order $order ): int;
}