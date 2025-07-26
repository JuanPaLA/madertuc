<?php

namespace OPTIMIZER\Api\adapters;

use InvalidArgumentException;
use JetBrains\PhpStorm\NoReturn;
use OPTIMIZER\Api\core\base\domain\Pagination;
use OPTIMIZER\Api\core\Core;
use OPTIMIZER\Api\core\orders\app\useCases\createOrder\CreateOrderRequest;
use OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData\SearchOrdersDataRequest;
use OPTIMIZER\Api\core\orders\app\useCases\updateOrder\UpdateOrderRequest;
use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\ProjectConfig;

class OrderController {
    public function __construct(public readonly Core $core) {
        $this->init();
    }

    public function init(): void {
        add_action( 'wp_ajax_create_order', [$this, 'handleCreateOrder']);
        add_action( 'wp_ajax_delete_order', [$this, 'handleDeleteOrder']);
        add_action( 'wp_ajax_search_orders', [$this, 'handleSearchOrders']);
        add_action( 'wp_ajax_upload_order_file', [ $this, 'handleUploadOrderFile' ] );
        add_action( 'wp_ajax_nopriv_upload_order_file', [ $this, 'handleUploadOrderFile' ] );
	    add_action('wp_ajax_download_order_template', [$this, 'handleDownloadOrderTemplate']);
	    add_action('wp_ajax_download_order_file', [$this, 'handleDownloadOrderFile']);
	    add_action('wp_ajax_update_order', [$this, 'handleUpdateOrder']);
    }

	#[NoReturn] public function handleDownloadOrderFile(): void {
		$order_id = $_GET['order_id'] ?? null;

		if (!$order_id) {
			wp_send_json_error(['message' => 'Missing order_id'], 400);
			exit;
		}

		$orderData = $this->core->getOrderData()->execute($order_id);

		$order_file = $this->core->orderWriter->write($orderData->order);

		header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
		header('Content-Disposition: attachment; filename="order-'.$order_id.'.xlsx"');
		header('Content-Length: ' . filesize($order_file));
		readfile($order_file);

		exit;
	}


	#[NoReturn] public function handleDownloadOrderTemplate(): void {
		$template_path = plugin_dir_path(__FILE__) . '../../statics/order-template.xlsx';

		if (!file_exists($template_path)) {
			wp_send_json_error(['message' => 'Template not found.'], 404);
			exit;
		}

		header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
		header('Content-Disposition: attachment; filename="order-template.xlsx"');
		header('Content-Length: ' . filesize($template_path));
		readfile($template_path);
		exit;
	}

	public function handleDeleteOrder(): void {
		try {
			$payload = $_POST['payload'] ?? null;

			// If payload is a JSON string, decode it first:
			if (is_string($payload)) {
				$payload = json_decode($payload, true);
			}

			$orderId = $payload['order_id'] ?? null;

			if (!$orderId) {
				throw new \Exception("Missing order_id");
			}

			$this->core->deleteOrder()->execute($orderId);

			wp_send_json_success([ 'success' => true]);
			exit;
		} catch (\RuntimeException $e) {
			wp_send_json_error(
				["message" => "Problema al ejecutar optimización. Considere reducir carga del pedido."],
				500,
			);
		} catch (\Exception $e) {
			wp_send_json_error(
				["message" => "parameter error {$e->getMessage()}"],
				403,
			);
		}
	}

    public function handleUploadOrderFile(): void {
        try {
            if (!isset($_FILES["excel_file"]) || $_FILES["excel_file"]["error"] !== UPLOAD_ERR_OK) {
                throw new InvalidArgumentException("Debe adjuntar un archivo válido.");
            }

            $file = $_FILES["excel_file"];
            $upload_dir = wp_upload_dir();
            $unique_name = uniqid('order_', true) . "_" . basename($file["name"]);
            $order_file_path = $upload_dir["path"] . "/" . $unique_name;

            if (!move_uploaded_file($file["tmp_name"], $order_file_path)) {
                throw new \RuntimeException("No se pudo guardar el archivo.");
            }

            // Use fluent reader to parse order
            $reader = $this->core->orderReader->withFile($order_file_path);
            $orderDto = $reader->getOrderDto();
            $projectConfig = $reader->getProjectConfig();


            $payload = [
                'project_name' => $orderDto->project_name,
                'customer_nid' => $orderDto->customer_nid,
                'customer_name' => $orderDto->customer_name,
                'customer_email' => $orderDto->customer_email,
                'board_configs' => [
                    'type' => $projectConfig->boardType,
                    'narrow_banding' => $projectConfig->narrowBanding,
                    'broad_banding' => $projectConfig->broadBanding,
                ],
                'rows' => array_map(function ($row) {
                    return [
                        'row' => $row->row,
                        'quantity' => $row->quantity,
                        'base' => $row->base,
                        'height' => $row->height,
                        'grain' => $row->grain,
                        'edge_bandings' => $row->edgeBandings,
                        'comments' => $row->comments,
                    ];
                }, $orderDto->rows)
            ];

            wp_send_json_success($payload);
        } catch (\Throwable $e) {
            wp_send_json_error(['message' => $e->getMessage()], 500);
        }
    }

    public function handleSearchOrders(  ): void {
        if ( ! isset( $_POST['pagination'])) {
            wp_send_json_error(
                [ "message" => "pagination must be set" ],
                403,
            );
        }

        try {
            $pagination = Pagination::fromJson( json_encode( $_POST['pagination'] ) );

            $sorting_direction = $_POST['sorting_direction'];

            $raw_filter = $_POST['search_filter'] ?? null;
            $search_filter = (!is_null($raw_filter) && $raw_filter !== '')
                ? $raw_filter
                : null;

            $request         = new SearchOrdersDataRequest(
                limit: $pagination->limit,
                offset: $pagination->offset,
                sorting_direction: $sorting_direction,
                search_filter: $search_filter
            );

            $orders_results = $this->core->searchOrdersData()->execute(request: $request);

            wp_send_json_success(
                value: $orders_results,
                status_code: 200
            );
        } catch (\Exception $e) {
            wp_send_json_error(
                [ "message" => "parameter error {$e->getMessage()}" ],
                403,
            );
        }
    }

    public function handleCreateOrder(): void {
        try {
            $payload = $_POST['payload'] ?? null;
            if (!is_array($payload)) throw new \Exception("Missing or invalid 'payload'");

            $projectConfig = ProjectConfig::fromArray($payload);

            $oderDto = OrderDto::fromArray($payload);

            $response = $this->core->createOrder()->execute(new CreateOrderRequest($oderDto, $projectConfig));

            wp_send_json_success([
                'id' => $response->optimization->orderId,
	            'render' => $response->optimization->render
            ]);
            exit;

        } catch (\RuntimeException $e) {
            wp_send_json_error(
                ["message" => "Problema al ejecutar optimización. Considere reducir carga del pedido."],
                500,
            );
        } catch (\Exception $e) {
            wp_send_json_error(
                ["message" => "parameter error {$e->getMessage()}"],
                403,
            );
        } catch (\Throwable $e) {
	        wp_send_json_error(
		        [
					"message" => "Optimización no resulta. Intenta reducir la carga de la orden.",
					"error" => "parameter error {$e->getMessage()}"
		        ],
		        404,
	        );
        }
    }

	public function handleUpdateOrder(): void {
		try {
			$payload = $_POST['payload'] ?? null;
			if (!is_array($payload)) {
				throw new \Exception("Missing or invalid 'payload'");
			}

			$orderId = $payload['order_id'] ?? null;
			if (!$orderId) {
				throw new \Exception("Missing 'order_id'");
			}

			$projectConfig = ProjectConfig::fromArray($payload);

			$orderDto = OrderDto::fromArray($payload);
			$request = new UpdateOrderRequest( orderId: $orderId, dto: $orderDto, config: $projectConfig );

			$response = $this->core->updateOrder()->execute($request);

			wp_send_json_success([
				'res' => $response,
				'id' => $projectConfig,
				'render' => $orderDto,
			]);
			exit;

		} catch (\RuntimeException $e) {
			wp_send_json_error(
				["message" => "Problema al ejecutar actualización. Considere reducir carga del pedido."],
				500,
			);
		} catch (\Exception $e) {
			wp_send_json_error(
				["message" => "parameter error {$e->getMessage()}"],
				403,
			);
		} catch (\Throwable $e) {
			wp_send_json_error(
				[
					"message" => "Actualización no resulta. Intenta reducir la carga de la orden.",
					"error" => "parameter error {$e->getMessage()}",
				],
				404,
			);
		}
	}

}