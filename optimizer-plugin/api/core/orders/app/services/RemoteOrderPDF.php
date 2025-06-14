<?php

namespace OPTIMIZER\Api\core\orders\app\services;

use DateTime;
use OPTIMIZER\Api\core\orders\domain\CutItem;
use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\OptimizationSettings;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\OrderRender;

class RemoteOrderPDF implements OrderRender {

    /**
     * @throws \Exception
     */
    public function generate(Order $order, Optimization $optimization, OptimizationSettings $settings = new OptimizationSettings()): string {
        $response = wp_remote_post('http://flask:4000/api/v1/optimize/madertuc/generate', array(
            'method'    => 'POST',
            'timeout'   => 60,
            'headers'   => array('Content-Type' => 'application/json'),
            'body'      => json_encode(array(
                'settings' => [
                    'width' => $settings->width,
                    'height' => $settings->height,
                    'board_margin' => 14,
                    'cut_width' => $settings->cut_width
                ],
                'order_data' => [
                    'id' => $order->getId(),
                    'project_name' => $order->getProjectName(),
                    'customer_name' => $order->getCustomerName(),
                    'customer_nid' => $order->getCustomerNID(),
                    'created_at' => $order->getCreatedAt()->format(\DateTime::ATOM),
                    'updated_at' => $order->getUpdatedAt()->format(\DateTime::ATOM),
                    'rows' => $order->rows
                ],
                'optimization_data' => [
                    'used' => $optimization->used,
                    'renders'=> $optimization->render
                ]
            )),
        ));

        is_wp_error($response) && throw new \Exception("PDF generation failed: " . $response->get_error_message());

        $code = wp_remote_retrieve_response_code($response);

        $code !== 200 && throw new \Exception("PDF generation failed with status code: $code");

        return wp_remote_retrieve_body($response);
    }
}