<?php

namespace OPTIMIZER\Api\core\orders\domain;

class Panel {
    public function __construct(
        public readonly string $panelId,
        public readonly int $cuts,
        public readonly int $unUsedCuts,
        public readonly float $usedCuts,
        public readonly float $unUsedSurface,
        public readonly float $usedSurface,
	    public readonly float $narrowEdgeBandingLength,
        public readonly float $broadEdgeBandingLength,
    ) {
    }
}