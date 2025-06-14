<?php

namespace OPTIMIZER\Api\core\orders\app\useCases\getOrderData;

use OPTIMIZER\Api\core\orders\app\services\OrderPDF;
use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\OrderRender;
use OPTIMIZER\Api\core\orders\domain\Orders;

class GetOrderData {
    private OrderRender $pdfService;
    public function __construct(
        private readonly Orders    $orders,
        private readonly Optimizations $optimizations
    ) {
        $this->pdfService = new OrderPDF();
    }

    public function execute(int $orderId): OrderData {
        $order = $this->orders->getById($orderId);
        $optimization = $this->optimizations->getByOrderId($orderId, $order->cutItems);
        /*$pdfContent = $this->pdfService->generate($order, $optimization);*/
        /*$pdfBase64 = base64_encode($pdfContent);*/
        return new OrderData($order, $optimization);
    }
}