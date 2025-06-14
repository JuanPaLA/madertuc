<?php

namespace OPTIMIZER\App;


class ScriptsRegistry {
    /**
     * @var array<string,array> Map of routes to script configurations
     */
    private array $routeScripts = [];

    /**
     * @var string Base plugin directory path
     */
    private string $pluginDir;

    /**
     * @var string Base plugin URL
     */
    private string $pluginUrl;

    /**
     * @param string $pluginFile The __FILE__ constant from the main plugin file
     */
    public function __construct(string $pluginFile) {
        $this->pluginDir = plugin_dir_path($pluginFile);
        $this->pluginUrl = plugins_url('', $pluginFile);
    }

    /**
     * Register scripts for a specific route
     *
     * @param string $route The normalized route path
     * @param array $scripts Array of script configurations
     *        Each item should be ['handle' => string, 'path' => string, 'deps' => array, 'footer' => bool]
     */
    public function registerRouteScripts(string $route, array $scripts): void {
        $this->routeScripts[$route] = $scripts;
        echo print_r($this->routeScripts);
    }

    /**
     * Enqueue registered scripts for a specific route if it matches current URL
     *
     * @param string $currentRoute The normalized current route
     * @return bool Whether scripts were enqueued
     */
    public function enqueueScriptsForRoute(string $currentRoute): bool {
        if (!isset($this->routeScripts[$currentRoute])) {
            return false;
        }

        foreach ($this->routeScripts[$currentRoute] as $script) {
            $this->enqueueScript(
                $script['handle'],
                $script['path'],
                $script['deps'] ?? ['jquery'],
            );
        }

        return true;
    }

    /**
     * Register and enqueue a single script
     *
     * @param string $handle Script handle
     * @param string $path Path relative to plugin directory
     * @param array $deps Script dependencies
     * @param bool $inFooter Whether to enqueue in footer
     * @return void
     */
    public function enqueueScript(string $handle, string $path, array $deps = ['jquery'], bool $inFooter = true): void {
        $scriptPath = $this->pluginDir . $path;

        if (!file_exists($scriptPath)) {
            error_log("Script file not found: {$scriptPath}");
            return;
        }

        $version = filemtime($scriptPath);
        $url = $this->pluginUrl . '/' . ltrim($path, '/');

        wp_register_script( $url, plugins_url( $path, __FILE__ ), [ 'jquery' ], $version, true );
        wp_enqueue_script( $url );
    }

    /**
     * Register and enqueue a model script (utility method)
     *
     * @param string $handle Script handle
     * @param string $path Path relative to plugin directory
     * @return void
     */
    public function enqueueModelScript(string $handle, string $path): void {
        $this->enqueueScript($handle, $path);

        // You could add additional logic specific to model scripts here
        // For example, localizing data for the model
    }

    /**
     * Inject common model scripts used across multiple routes
     *
     * @return void
     */
    public function injectCommonModelScripts(): void {
        // Add your common model scripts here
        // Example:
        // $this->enqueueScript('common-model', 'inc/ui/models/CommonModel.js');
    }
}