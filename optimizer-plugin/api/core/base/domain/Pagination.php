<?php

namespace OPTIMIZER\Api\core\base\domain;

use InvalidArgumentException;

class Pagination {
    public readonly int $limit;
    public readonly int $offset;

    public function __construct(int $limit, int $offset) {
        $this->limit  = $limit;
        $this->offset = $offset;
    }

    public static function fromJson( ?string $json  ): Pagination {
        $data = json_decode($json, true);

        if (!isset($data['limit'], $data['offset'] )) {
            throw new InvalidArgumentException('Invalid data to create NotificationPreference.');
        }

        $limit = (int)$data['limit'];
        $offset = (int)$data['offset'];

        return new Pagination($limit, $offset);
    }
}
