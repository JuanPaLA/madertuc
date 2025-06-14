<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\createOrder;

use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\Row;

class CreateOrderResponse {
    /**
     * @param Row[] $pieces
     * @param int $id
     * @param Optimization $optimization
     * @param string|null $pdfBase64
     */
    public function __construct(
        public readonly array $pieces,
        public readonly int $id,
        public readonly Optimization $optimization,
        public ?string $pdfBase64 = null
    ) {
    }
}