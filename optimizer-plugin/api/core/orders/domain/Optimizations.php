<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface Optimizations {
    public function nextId(): int;
    public function create(Optimization $optimization): int;

    /**
     * @param int $orderId
     * @param CutItem[] $cutItems
     * @return Optimization
     */
    public function getByOrderId(int $orderId, array $cutItems): Optimization;

	public function delete( int $orderId );

	public function update( Optimization $optimization ): int;
}