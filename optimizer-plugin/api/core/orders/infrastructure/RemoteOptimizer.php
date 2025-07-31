<?php

namespace OPTIMIZER\Api\core\orders\infrastructure;

use OPTIMIZER\Api\core\orders\domain\CutItem;
use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\OptimizationSettings;
use OPTIMIZER\Api\core\orders\domain\Optimizer;
use OPTIMIZER\Api\core\orders\domain\UnUsed;
use OPTIMIZER\Api\core\orders\domain\Used;

class RemoteOptimizer implements Optimizer {

    /**
     * @inheritDoc
     */
    public function calculate(OptimizationSettings $settings, array $rows, int $orderId, int $optimizationId): Optimization {

        $response = wp_remote_post('http://flask:4000/api/v1/optimize/madertuc/calculate', array(
            'method'    => 'POST',
            'timeout'   => 1000,
            'headers'   => array('Content-Type' => 'application/json'),
            'body'      => json_encode(array(
                'settings' => [
                    'width' => $settings->width,
                    'height' => $settings->height,
                    'filled_margin' => $settings->filled_margin,
                    'cut_width' => $settings->cut_width
                ],
                'items' => CutItem::fromRows($rows)
            )),
        ));

        if (is_wp_error($response)) {
            error_log($response->get_error_message());
            error_log(json_encode($response));
            throw new \RuntimeException('Remote optimization failed: ' . $response->get_error_message());
        }

        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        $unUsed = UnUsed::fromArray($data['unused']);
        $used = Used::fromArray($data['used']);
        $render = $data['svg_by_panel'];

        return new Optimization($optimizationId, $orderId, $unUsed, $used, $render, CutItem::fromRows($rows));
    }
}