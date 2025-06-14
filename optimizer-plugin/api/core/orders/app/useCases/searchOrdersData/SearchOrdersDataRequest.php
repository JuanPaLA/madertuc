<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData;

use OPTIMIZER\Api\core\base\domain\Pagination;

class SearchOrdersDataRequest {
    public readonly Pagination $pagination;

    public function __construct(
        int $limit = 100,
        int $offset = 0,
        public readonly string $sorting_direction = 'ASC',
        public readonly ?string $search_filter = null
    ) {
        $this->pagination = new Pagination( limit: $limit, offset: $offset);
    }
}