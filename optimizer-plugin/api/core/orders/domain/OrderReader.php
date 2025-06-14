<?php

namespace OPTIMIZER\Api\core\orders\domain;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\dtos\RowDto;

interface OrderReader {
    public function getOrderDto(): OrderDto;

    public function getProjectConfig(): ProjectConfig;

    /**
     * @return RowDto[] array
     */
    public function getRowsDto(): array;
}