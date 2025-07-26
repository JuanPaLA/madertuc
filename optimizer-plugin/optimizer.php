<?php
/**
 * @package Optimizer
 * Plugin Name: Optimizer
 * Description: Optimizer for madertuc.
 * Version: 0.0.0
 * Requires at least: 5.8
 * Requires PHP: 8.1.00
 * Author: JPLA
 * License: GPLv2 or later
 */

use OPTIMIZER\Api\adapters\OrderController; 
use OPTIMIZER\Api\core\Core;
use OPTIMIZER\Api\core\orders\app\useCases\searchOrdersData\SearchOrdersDataRequest;

function add_order_id_query_var( $vars ) {
    $vars[] = 'order_id';
    return $vars;
}

add_filter( 'query_vars', 'add_order_id_query_var' );

if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require __DIR__ . '/vendor/autoload.php';
}

class OptimizerPlugin {
    private OrderController $orderController;

    public function __construct(public readonly Core $core) {
        $this->orderController = new OrderController($this->core);
        add_action('init', [$this, 'registerCustomEndpoints']);
        add_action('template_redirect', [$this, 'handleTemplateRedirect']);
        add_action('wp_enqueue_scripts', [$this, 'handleEnqueueScripts']);
    }

    public function registerCustomEndpoints(): void {
        add_rewrite_rule('^optimizer/create/?$', 'index.php?optimizer_action=create', 'top');
        add_rewrite_rule('^optimizer/result/?$', 'index.php?pagename=optimizer-result', false);
        add_rewrite_rule('^optimizer/results/', 'index.php?pagename=optimizer-results', false);
	    add_rewrite_rule('^optimizer/edit/?$', 'index.php?pagename=optimizer-edit-order-presenter&order_id=$matches[1]', 'top');
        flush_rewrite_rules();
    }

    public function handleTemplateRedirect(): void {
        global $wp;
        $current_url = home_url($wp->request);

	    if (strpos($current_url, '/optimizer/edit') !== false && get_query_var('order_id')) {
		    define('IS_OPTIMIZER_EDIT_PAGE', true);

		    !is_user_logged_in() && wp_redirect(home_url());

		    $custom_template = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/edit/index.php';
		    if (file_exists($custom_template)) {
			    require_once(ABSPATH . 'wp-load.php');
			    require_once(ABSPATH . 'wp-includes/template-loader.php');
			    do_action('wp_enqueue_scripts');
			    get_header();
			    include $custom_template;
			    get_footer();
			    exit();
		    }
	    }


	    if (strpos($current_url, '/optimizer/create') !== false) {
            define('IS_OPTIMIZER_CREATE_PAGE', true);

            !is_user_logged_in() && wp_redirect(home_url());

            $custom_template = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/create/index.php';
            if (file_exists($custom_template)) {
                require_once(ABSPATH . 'wp-load.php');
                require_once(ABSPATH . 'wp-includes/template-loader.php');
                do_action('wp_enqueue_scripts');
                get_header();
                include $custom_template;
                get_footer();
                exit();
            }
        }

        if (strpos($current_url, '/optimizer/result') !== false && get_query_var('order_id')) {
            define('IS_OPTIMIZER_RESULT_PAGE', true);

            !is_user_logged_in() && wp_redirect(home_url());

            $custom_template = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/result/index.php';
            if (file_exists($custom_template)) {
                require_once(ABSPATH . 'wp-load.php');
                require_once(ABSPATH . 'wp-includes/template-loader.php');
                do_action('wp_enqueue_scripts');
                get_header();
                include $custom_template;
                get_footer();
                exit();
            }
        }

        if (strpos($current_url, '/optimizer/results') !== false) {
            define('IS_OPTIMIZER_RESULTS_PAGE', true);

            !is_user_logged_in() && wp_redirect(home_url());

            $custom_template = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/results/index.php';
            if (file_exists($custom_template)) {
                require_once(ABSPATH . 'wp-load.php');
                require_once(ABSPATH . 'wp-includes/template-loader.php');
                do_action('wp_enqueue_scripts');
                get_header();
                include $custom_template;
                get_footer();
                exit();
            }
        }
    }

    public function handleEnqueueScripts(): void {
        $this->enqueueCreateOrderScripts();
        $this->enqueueResultOrderScripts();
		$this->enqueueEditOrderScripts();
        $this->enqueueResultsScripts();
    }

	private function registerAndEnqueueScript(string $handle, string $relative_path): void {
        $script_path = plugin_dir_path(__FILE__) . $relative_path;
        $script_version = filemtime($script_path);

        wp_register_script(
            $handle,
            plugins_url($relative_path, __FILE__),
            ['jquery'],
            $script_version,
            true
        );
        wp_enqueue_script($handle);
    }

    private function enqueueResultsScripts(): void {
        if (defined('IS_OPTIMIZER_RESULTS_PAGE') && IS_OPTIMIZER_RESULTS_PAGE) {

            $this->enqueueCommonStyle();

            $this->registerAndEnqueueScript('core', 'app/core/Core.js');
            $this->registerAndEnqueueScript('order-service', 'app/core/models/OrderService.js');
            $this->registerAndEnqueueScript('http-order-service', 'app/core/infra/HttpOrderService.js');
	        $this->registerAndEnqueueScript('delete-order-use-case', 'app/core/app/DeleteOrder.js');

            $this->registerAndEnqueueScript('default-view', 'app/base/models/DefaultView.js');
            $this->registerAndEnqueueScript('default-view-model', 'app/base/models/DefaultViewModel.js');
            $this->registerAndEnqueueScript('pagination-model', 'app/base/models/Pagination.js');

            $this->registerAndEnqueueScript('piece-model', 'app/core/models/Piece.js');
            $this->registerAndEnqueueScript('order-model', 'app/core/models/Order.js');

            $this->registerAndEnqueueScript('results-order-view', 'app/ui/pages/optimizer/results/ResultsOrderView.js');
            $this->registerAndEnqueueScript('results-order-view-model', 'app/ui/pages/optimizer/results/ResultsOrderViewModel.js');

            $presenter_script_path = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/results/ResultsOrderPresenter.js';
            $presenter_version = filemtime($presenter_script_path);

            $style_version = '1.0.0';
            wp_register_style(
                'optimizer-results-style',
                plugins_url('app/ui/pages/optimizer/results/index.css', __FILE__),
                [],
                $style_version
            );

            wp_enqueue_style('optimizer-results-style');

            wp_register_script(
                'optimizer-results-presenter',
                plugins_url('app/ui/pages/optimizer/results/ResultsOrderPresenter.js', __FILE__),
                ['jquery', 'default-view', 'default-view-model', 'order-model', 'piece-model'],
                $presenter_version,
                true
            );

            $orders_data = $this->core->searchOrdersData()->execute(request: new SearchOrdersDataRequest(limit: 100, offset: 0, sorting_direction: 'DESC'));

            wp_localize_script('optimizer-results-presenter', 'ubix_params', [
                'nonce' => wp_create_nonce('optimizer-results-presenter'),
                'user_id' => get_current_user_id(),
                'ajax_url' => admin_url('admin-ajax.php'),
                'orders' => $orders_data->items,
                'pagination' => $orders_data->pagination,
                'total_count' => $orders_data->total_count
            ]);

            wp_enqueue_script('optimizer-results-presenter');
        }
    }

    private function enqueueCreateOrderScripts(): void {
        if (defined('IS_OPTIMIZER_CREATE_PAGE') && IS_OPTIMIZER_CREATE_PAGE) {

            $this->enqueueCommonStyle();

            $this->registerAndEnqueueScript('core', 'app/core/Core.js');
            $this->registerAndEnqueueScript('order-service', 'app/core/models/OrderService.js');
            $this->registerAndEnqueueScript('http-order-service', 'app/core/infra/HttpOrderService.js');
            $this->registerAndEnqueueScript('create-order-use-case', 'app/core/app/CreateOrder.js');

            $this->registerAndEnqueueScript('default-view', 'app/base/models/DefaultView.js');
            $this->registerAndEnqueueScript('default-view-model', 'app/base/models/DefaultViewModel.js');
            $this->registerAndEnqueueScript('piece-model', 'app/core/models/Piece.js');
            $this->registerAndEnqueueScript('optimization-model', 'app/core/models/Optimization.js');

            $this->registerAndEnqueueScript('create-order-view', 'app/ui/pages/optimizer/create/CreateOrderView.js');
            $this->registerAndEnqueueScript('create-order-view-model', 'app/ui/pages/optimizer/create/CreateOrderViewModel.js');

            $presenter_script_path = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/create/CreateOrderPresenter.js';
            $presenter_version = filemtime($presenter_script_path);

            $style_version = '1.0.0';
            wp_register_style(
                'optimizer-create-style',
                plugins_url('app/ui/pages/optimizer/create/index.css', __FILE__),
                [],
                $style_version
            );

            wp_enqueue_style('optimizer-create-style');

            wp_register_script(
                'optimizer-create-presenter',
                plugins_url('app/ui/pages/optimizer/create/CreateOrderPresenter.js', __FILE__),
                ['jquery', 'default-view', 'default-view-model', 'piece-model'],
                $presenter_version,
                true
            );

            wp_localize_script('optimizer-create-presenter', 'ubix_params', [
                'nonce' => wp_create_nonce('optimizer-create-presenter'),
                'user_id' => get_current_user_id(),
                'ajax_url' => admin_url('admin-ajax.php'),
            ]);

            wp_enqueue_script('optimizer-create-presenter');
        }
    }

	private function enqueueEditOrderScripts(): void {
		if ( defined('IS_OPTIMIZER_EDIT_PAGE') && IS_OPTIMIZER_EDIT_PAGE) {

			$this->registerAndEnqueueScript('core', 'app/core/Core.js');
			$this->registerAndEnqueueScript('order-service', 'app/core/models/OrderService.js');
			$this->registerAndEnqueueScript('http-order-service', 'app/core/infra/HttpOrderService.js');
			$this->registerAndEnqueueScript('update-order-use-case', 'app/core/app/UpdateOrder.js');

			$this->registerAndEnqueueScript('default-view', 'app/base/models/DefaultView.js');
			$this->registerAndEnqueueScript('default-view-model', 'app/base/models/DefaultViewModel.js');
			$this->registerAndEnqueueScript('piece-model', 'app/core/models/Piece.js');
			$this->registerAndEnqueueScript('unsused-model', 'app/core/models/UnUsed.js');
			$this->registerAndEnqueueScript('used-model', 'app/core/models/Used.js');
			$this->registerAndEnqueueScript('cut-model', 'app/core/models/Cut.js');
			$this->registerAndEnqueueScript('panel-model', 'app/core/models/Panel.js');
			$this->registerAndEnqueueScript('order-model', 'app/core/models/Order.js');
			$this->registerAndEnqueueScript('optimization-model', 'app/core/models/Optimization.js');

			$this->registerAndEnqueueScript('edit-order-view', 'app/ui/pages/optimizer/edit/EditOrderView.js');
			$this->registerAndEnqueueScript('edit-order-view-model', 'app/ui/pages/optimizer/edit/EditOrderViewModel.js');

			$this->enqueueCommonStyle();

			$style_version = '1.0.0';
			wp_register_style(
				'optimizer-create-style',
				plugins_url('app/ui/pages/optimizer/create/index.css', __FILE__),
				[],
				$style_version
			);

			wp_enqueue_style('optimizer-create-style');

			$presenter_path = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/edit/EditOrderPresenter.js';
			$presenter_version = filemtime($presenter_path);

			wp_register_script(
				'optimizer-edit-order-presenter',
				plugins_url('app/ui/pages/optimizer/edit/EditOrderPresenter.js', __FILE__),
				['jquery'],
				$presenter_version,
				true
			);

			$order_id = get_query_var('order_id');
			$orderData = $this->core->getOrderData()->execute($order_id);

			wp_localize_script('optimizer-edit-order-presenter', 'ubix_params', [
				'nonce' => wp_create_nonce('optimizer-edit-order-presenter'),
				'user_id' => get_current_user_id(),
				'ajax_url' => admin_url('admin-ajax.php'),
				'order' => $orderData->order,
				'result' => $orderData->optimization
			]);

			wp_enqueue_script('optimizer-edit-order-presenter');
		}
	}

    private function enqueueResultOrderScripts(): void {
        if (defined('IS_OPTIMIZER_RESULT_PAGE') && IS_OPTIMIZER_RESULT_PAGE) {
            $this->enqueueCommonStyle();

            $this->registerAndEnqueueScript('piece-model', 'app/core/models/Piece.js');
			$this->registerAndEnqueueScript('pdf-view', 'app/ui/pages/optimizer/result/PDFRendererView.js');
			$this->registerAndEnqueueScript('panel-detail-view', 'app/ui/pages/optimizer/result/PanelDetailView.js');

			$this->registerAndEnqueueScript('core', 'app/core/Core.js');

            $this->registerAndEnqueueScript('default-view', 'app/base/models/DefaultView.js');
            $this->registerAndEnqueueScript('default-view-model', 'app/base/models/DefaultViewModel.js');

            $this->registerAndEnqueueScript('optimization-model', 'app/core/models/Optimization.js');
            $this->registerAndEnqueueScript('order-model', 'app/core/models/Order.js');
            $this->registerAndEnqueueScript('unUsed-model', 'app/core/models/UnUsed.js');
            $this->registerAndEnqueueScript('used-model', 'app/core/models/Used.js');
            $this->registerAndEnqueueScript('cut-model', 'app/core/models/Cut.js');
            $this->registerAndEnqueueScript('panel-model', 'app/core/models/Panel.js');

            $this->registerAndEnqueueScript('result-view-model', 'app/ui/pages/optimizer/result/ResultOrderViewModel.js');
            $this->registerAndEnqueueScript('result-view', 'app/ui/pages/optimizer/result/ResultOrderView.js');

            $presenter_script_path = plugin_dir_path(__FILE__) . 'app/ui/pages/optimizer/result/ResultOrderPresenter.js';
            $presenter_version = filemtime($presenter_script_path);

            $order_id             = get_query_var( 'order_id', false );

            $orderData = $this->core->getOrderData()->execute($order_id);

            $style_version = '1.0.0';
            wp_register_style(
                'optimizer-result-style',
                plugins_url('app/ui/pages/optimizer/result/index.css', __FILE__),
                [],
                $style_version
            );

            wp_enqueue_style('optimizer-result-style');

            wp_register_script(
                'optimizer-result-presenter',
                plugins_url('app/ui/pages/optimizer/result/ResultOrderPresenter.js', __FILE__),
                ['jquery', 'piece-model', 'pdf-view', 'default-view', 'default-view-model', 'optimization-model', 'cut-model'],
                $presenter_version,
                true
            );

            wp_localize_script('optimizer-result-presenter', 'ubix_params', [
                'nonce' => wp_create_nonce('optimizer-result-presenter'),
                'user_id' => get_current_user_id(),
                'ajax_url' => admin_url('admin-ajax.php'),
                'order' => $orderData->order,
                'result' => $orderData->optimization
            ]);

            wp_enqueue_script('optimizer-result-presenter');

        }
    }

    private function enqueueCommonStyle(): void {
        $style_version = filemtime(plugin_dir_path(__FILE__) . 'app/ui/styles/index.css');

        wp_register_style(
            'optimizer-common-style',
            plugins_url('app/ui/styles/index.css', __FILE__),
            [],
            $style_version
        );

        wp_enqueue_style('optimizer-common-style');
    }
}

$core = new Core();
$optimizer = new OptimizerPlugin($core);


