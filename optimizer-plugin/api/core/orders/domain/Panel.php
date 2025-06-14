<?php

namespace OPTIMIZER\Api\core\orders\domain;

class Panel {
    public function __construct(
        public readonly string $panelId,
        public readonly int $cuts, //count
        public readonly int $unUsedCuts, //count
        public readonly float $usedCuts, //count
        public readonly float $unUsedSurface, //%
        public readonly float $usedSurface //%
    ) {
    }
}