<?php

namespace OPTIMIZER\Api\core\orders\domain\dtos;


class OrderDto {
    /**
     * @param string $project_name
     * @param string $customer_nid
     * @param string $customer_name
     * @param string $customer_email
     * @param RowDto[] $rows
     */
    public function __construct(
        public string $project_name,
        public string $customer_nid,
        public string $customer_name,
        public string $customer_email,
        public array $rows
    ) {
    }

    public static function fromArray(array $data): self {
        if (!isset($data['project_name'], $data['customer_nid'], $data['customer_name'], $data['customer_email'], $data['rows']) || !is_array($data['rows'])) {
            throw new \InvalidArgumentException("Invalid order payload structure.");
        }

        $pieces = array_map(function (array $row): RowDto {
            return new RowDto(
                row: (int)($row['row'] ?? 0),
                quantity: isset($row['quantity']) ? (int)$row['quantity'] : null,
                base: isset($row['base']) ? (int)$row['base'] : null,
                height: isset($row['height']) ? (int)$row['height'] : null,
                grain: (string)($row['grain'] ?? 'libre'),
                edgeBandings: $row['edge_bandings'] ?? [],
                comments: (string)($row['comments'] ?? '')
            );
        }, $data['rows']);

        return new self(
            project_name: (string)$data['project_name'],
            customer_nid: (string)$data['customer_nid'],
            customer_name: (string)$data['customer_name'],
            customer_email: (string)$data['customer_email'],
            rows: $pieces
        );
    }
}
