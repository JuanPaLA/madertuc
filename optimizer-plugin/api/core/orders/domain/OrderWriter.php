<?php

namespace OPTIMIZER\Api\core\orders\domain;

interface OrderWriter {
	public function write( Order $order ): string;
}