<?php

namespace OPTIMIZER\Api\core\base\domain;

class PaginatedResults {
    public readonly array $items;
    public readonly int $total_count;
    public readonly Pagination $pagination;

    /**
     * @param array $items
     * @param int $total_count
     * @param Pagination|null $pagination
     */
    public function __construct( array $items,  int $total_count, Pagination $pagination = null ) {
        $this->items       = $items;
        $this->total_count = $total_count;
        $this->pagination  = $pagination;
    }
}