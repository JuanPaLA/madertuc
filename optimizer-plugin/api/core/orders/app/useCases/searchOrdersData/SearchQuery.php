<?php /** @noinspection SqlNoDataSourceInspection */

namespace OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData;

use OPTIMIZER\Api\core\base\domain\PaginatedResults;

class SearchQuery {

    public function search(SearchOrdersDataRequest $request): PaginatedResults {
        $limit  = $request->pagination->limit;
        $offset = $request->pagination->offset;
        $filter = $request->search_filter;

        global $wpdb;
        $table = 'madertuc_orders_details';

        $whereClause = '';
        $queryParams = [];

        if (!empty($filter)) {
            $like = '%' . $wpdb->esc_like($filter) . '%';
            $whereClause = "
                WHERE 
                    customer_name LIKE %s OR 
                    customer_email LIKE %s OR 
                    project_name LIKE %s OR
                    customer_nid LIKE %s
            ";
            $queryParams[] = $like;
            $queryParams[] = $like;
            $queryParams[] = $like;
            $queryParams[] = $like;
        }

        $query = "
            SELECT 
                id, 
                created_at as createdAt, 
                updated_at as updatedAt, 
                customer_name as customerName, 
                project_name as projectName,
                customer_nid as customerNID,
            	config
            FROM 
                {$table}
            {$whereClause}
            ORDER BY id {$request->sorting_direction}
            LIMIT %d OFFSET %d
        ";

        $queryParams[] = $limit;
        $queryParams[] = $offset;

        $items = $wpdb->get_results(
            $wpdb->prepare($query, ...$queryParams),
            ARRAY_A
        );

        $items = array_map(function ($item) {
            $item['createdAt'] = new \DateTime($item['createdAt']);
            $item['updatedAt'] = new \DateTime($item['updatedAt']);
			$item['config'] = json_decode($item['config']);
            return $item;
        }, $items);

        $countQuery = "SELECT COUNT(*) FROM {$table} {$whereClause}";
        $countParams = [];

        if (!empty($filter)) {
            $countParams[] = $like;
            $countParams[] = $like;
            $countParams[] = $like;
        }

        $total_count = $wpdb->get_var($wpdb->prepare($countQuery, ...$countParams));

        return new PaginatedResults(
            items: $items,
            total_count: intval($total_count),
            pagination: $request->pagination
        );
    }


}