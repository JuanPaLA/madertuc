<?php

namespace OPTIMIZER\Api\core\orders\domain;

class OptimizationSettings {
    public function __construct(
        public readonly int $width = 1830,
        public readonly int $height = 2600,
        public readonly float $cut_width = 5,
        public readonly float $filled_margin = 5,
    ) {
    }
}