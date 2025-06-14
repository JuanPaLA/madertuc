<?php /** @noinspection SqlNoDataSourceInspection */

namespace OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData;


use OPTIMIZER\Api\core\base\domain\PaginatedResults;

class SearchOrdersData {


    public function execute(SearchOrdersDataRequest $request): PaginatedResults {
        $query = new SearchQuery();

        return $query->search($request);
    }
}