<?php

namespace OPTIMIZER\App;

class RoutesManager {
    private RouterRegistry $routerRegistry;

    public function __construct(RouterRegistry $routerRegistry) {
        $this->routerRegistry = $routerRegistry;
    }

    /**
     * Register a route with template, scripts, and action callback
     *
     * @param string $path Route path
     * @param array $config Route configuration with optional keys:
     *        - template: string - Path to template file
     *        - scripts: array - Array of script configurations
     *        - action: callable - Action callback
     * @return void
     */
    public function registerRoute(string $path, array $config): void {
        $normalizedPath = $this->routerRegistry->normalizePath($path);

        if (isset($config['template'])) {
            $this->routerRegistry->addTemplateRoute($normalizedPath, $config['template']);
        }
    }

    /**
     * Get template for the current request
     *
     * @return string|null
     */
    public function getTemplate(): ?string {
        $currentUrl = $this->routerRegistry->getCurrentRelativeUrl();
        return $this->routerRegistry->resolveTemplate($currentUrl);
    }
}