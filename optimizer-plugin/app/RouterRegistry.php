<?php
namespace OPTIMIZER\App;

class RouterRegistry {

    /**
     * @var array<string,string> Map of routes to template paths
     */
    private array $templateRoutes = [];

    /**
     * @var array<string,callable> Map of routes to callbacks
     */
    private array $actionRoutes = [];

    /**
     * Normalize a URL path
     * @param string $path
     * @return string
     */
    public function normalizePath(string $path): string {
        return '/' . trim($path, '/') . '/';
    }

    /**
     * Extract the path from the current URL
     * @param string $current_url
     * @return string
     */
    public function extractPath(string $current_url): string {
        return $this->normalizePath(parse_url($current_url, PHP_URL_PATH) ?: '');
    }

    /**
     * Register a template for a specific path
     * @param string $path The request path
     * @param string $template_path The template file path
     */
    public function addTemplateRoute(string $path, string $template_path): void {
        $this->templateRoutes[$this->normalizePath($path)] = $template_path;
    }

    /**
     * Register an action callback for a specific path
     * @param string $path The request path
     * @param callable $callback The callback to execute
     */
    public function addActionRoute(string $path, callable $callback): void {
        $this->actionRoutes[$this->normalizePath($path)] = $callback;
    }

    /**
     * Get the template for the current URL, if any
     * @param string $current_url
     * @return string|null Template path or null if not found
     */
    public function resolveTemplate(string $current_url): ?string {
        $path = $this->extractPath($current_url);

        if (isset($this->templateRoutes[$path])) {
            $template_path = $this->templateRoutes[$path];

            if (file_exists($template_path)) {
                return $template_path;
            } else {
                error_log("Template file not found: {$template_path}");
            }
        }

        return null;
    }

    /**
     * Execute action for the current URL, if any
     * @param string $current_url
     * @return bool Whether an action was executed
     */
    public function resolveAction(string $current_url): bool {
        $path = $this->extractPath($current_url);

        if (isset($this->actionRoutes[$path])) {
            call_user_func($this->actionRoutes[$path], $current_url);
            return true;
        }

        return false;
    }

    /**
     * Get the current URL path relative to the WordPress home URL
     * @return string
     */
    public function getCurrentRelativeUrl(): string {
        $base_path = parse_url(home_url(), PHP_URL_PATH);
        $base_path = rtrim($base_path ?: '', '/');

        return str_replace($base_path, '', $_SERVER['REQUEST_URI']);
    }
}