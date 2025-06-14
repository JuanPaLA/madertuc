<?php
namespace OPTIMIZER\App;

class Router {
    private RouterRegistry $routerRegistry;

    public function __construct(RouterRegistry $routerRegistry) {
        $this->routerRegistry = $routerRegistry;
    }


    /**
     * Register a URL path to a handler callback.
     * @param string $path The request path (exact match).
     * @param callable $callback function(string $current_url): void
     */
    public function addRoute(string $path, callable $callback): void {
        $this->routerRegistry->addActionRoute($path, $callback);
    }

    /**
     * Dispatch the current URL: if a route matches, invoke its callback.
     * @param string $current_url The current request URI path.
     */
    public function dispatch(string $current_url): void {
        $this->routerRegistry->resolveAction($current_url);
    }
}