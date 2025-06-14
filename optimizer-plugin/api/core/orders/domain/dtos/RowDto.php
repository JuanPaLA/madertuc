<?php

namespace OPTIMIZER\Api\core\orders\domain\dtos;

class RowDto {
    /**
     * @param int $row
     * @param int $quantity
     * @param int $base
     * @param int $height
     * @param string $grain
     * @param array $edgeBandings
     * @param string $comments
     */
    public function __construct(
        public readonly int $row,
        public readonly int $quantity,
        public readonly int $base,
        public readonly int $height,
        public readonly string $grain,
        public readonly array $edgeBandings,
        public readonly string $comments
    ) {

    }
}
