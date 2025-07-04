class DefaultView {
    constructor() {
        this.#injectNavigation()
    }

    /**
     * @param {
     * CreateOrderViewModel |
     * ResultOrderViewModel |
     * ResultsOrderViewModel |
     * EditOrderViewModel
     * } model
     */
    update(model) { }

    /**
     *
     * @param {boolean} isLoading
     */
    setLoader(isLoading) {
        isLoading ? this.showLoader() : this.hideLoader()
    }

    showLoader() {
        jQuery('#loading-indicator').show();
    }

    hideLoader() {
        jQuery('#loading-indicator').hide();
    }

    /**
     * Injects navigation menu for optimizer routes
     */
    #injectNavigation() {
        const routes = [
            { label: 'Nueva Orden', path: '/optimizer/create' },
            { label: 'Órdenes históricas', path: '/optimizer/results' }
        ];

        const currentPath = window.location.pathname;
        const queryParams = new URLSearchParams(window.location.search);

        if (currentPath.startsWith('/optimizer/result') && queryParams.has('order_id')) {
            routes.push({
                label: 'Orden',
                path: `/optimizer/result/?order_id=${queryParams.get('order_id')}`
            });
        }

        const $nav = jQuery('<nav class="optimizer-nav" style="padding:1em; background:#f5f5f5; margin-bottom:2em;"></nav>');
        const $ul = jQuery('<ul style="display:flex; gap:1em; list-style:none;"></ul>');

        routes.forEach(route => {
            const isActive = currentPath.startsWith(route.path.split('?')[0]);
            const $a = jQuery('<a></a>')
                .attr('href', route.path)
                .text(route.label)
                .css({
                    textDecoration: 'none',
                    fontWeight: isActive ? 'bold' : 'normal'
                });

            $ul.append(jQuery('<li></li>').append($a));
        });

        $nav.append($ul);

        const $header = jQuery('#header');
        if ($header.length) {
            $header.empty().append($nav);
        }
    }

}