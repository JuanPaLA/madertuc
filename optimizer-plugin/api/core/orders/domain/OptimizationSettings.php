<?php

namespace OPTIMIZER\Api\core\orders\domain;

class OptimizationSettings {
    public function __construct(
        public readonly int $width = 2600,
        public readonly int $height = 1830,
        public readonly float $cut_width = 0.3,
    ) {
    }
}