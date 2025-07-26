<?php

namespace OPTIMIZER\Api\core;

use OPTIMIZER\Api\core\orders\app\services\RemoteOrderPDF;
use OPTIMIZER\Api\core\orders\app\useCases\createOrder\CreateOrder;
use OPTIMIZER\Api\core\orders\app\useCases\deleteOrder\DeleteOrder;
use OPTIMIZER\Api\core\orders\app\useCases\getOrderData\GetOrderData;
use OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData\SearchOrdersData;
use OPTIMIZER\Api\core\orders\app\useCases\updateOrder\UpdateOrder;
use OPTIMIZER\Api\core\orders\domain\Optimizations;
use OPTIMIZER\Api\core\orders\domain\Optimizer;
use OPTIMIZER\Api\core\orders\domain\OrderRender;
use OPTIMIZER\Api\core\orders\domain\Orders;
use OPTIMIZER\Api\core\orders\domain\OrderWriter;
use OPTIMIZER\Api\core\orders\infrastructure\PHPOfficeOrderReader;
use OPTIMIZER\Api\core\orders\infrastructure\PHPOfficeOrderWriter;
use OPTIMIZER\Api\core\orders\infrastructure\RemoteOptimizer;
use OPTIMIZER\Api\core\orders\infrastructure\WPDBOptimizations;
use OPTIMIZER\Api\core\orders\infrastructure\WPDBOrders;
use OPTIMIZER\Migrations\MigrationRunner;

class Core {
    private Orders $orders;
    private Optimizations $optimizations;
    private Optimizer $optimizer;
    public readonly OrderRender $pdfService;
    public PHPOfficeOrderReader $orderReader;
	private MigrationRunner $migration_runner;
	public readonly OrderWriter $orderWriter;

	public function __construct() {
        $this->orders = new WPDBOrders();
        $this->optimizations = new WPDBOptimizations();
        $this->optimizer = new RemoteOptimizer();
        $this->pdfService = new RemoteOrderPDF();
        $this->orderReader = new PHPOfficeOrderReader();
		$this->migration_runner = new MigrationRunner();
		$this->orderWriter = new PHPOfficeOrderWriter();
		$this->migration_runner->run();
    }

    public function createOrder(): CreateOrder {
        return new CreateOrder($this->orders, $this->optimizer, $this->optimizations);
    }

    public function getOrderData(): GetOrderData {
        return new GetOrderData($this->orders, $this->optimizations);
    }

    public function searchOrdersData(): SearchOrdersData {
        return new SearchOrdersData();
    }

	public function deleteOrder(): DeleteOrder {
		return new DeleteOrder(orders: $this->orders, optimizations: $this->optimizations);
	}

	public function updateOrder(): UpdateOrder {
		return new  UpdateOrder($this->orders, $this->optimizer, $this->optimizations);
	}
}