<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface Optimizer {
    /**
     * @param OptimizationSettings $settings
     * @param Row[] $rows
     * @param int $orderId
     * @param int $optimizationId
     * @return Optimization
     */
    public function calculate(OptimizationSettings $settings, array $rows, int $orderId, int $optimizationId): Optimization;
}