<?php

namespace OPTIMIZER\Api\core\orders\domain;

class Border {
    public function __construct(
        public readonly Edge        $edge,
        public readonly EdgeBanding $edgeBanding
    ) {
    }

    public function getEdge(): Edge {
        return $this->edge;
    }

    public function getBanding(): EdgeBanding {
        return $this->edgeBanding;
    }

}