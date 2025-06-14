<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface OrderRender {
    public function generate(Order $order, Optimization $optimization, OptimizationSettings $settings = new OptimizationSettings());
}