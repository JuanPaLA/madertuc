class DefaultView {
    constructor() {
        this.#injectNavigation()
        this.#ensureModalContainer()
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
     * Shows a modal dialog with configurable parts.
     * @param {Object} options
     * @param {string|jQuery} options.header - Modal header HTML/text.
     * @param {string|jQuery} options.body - Modal body HTML/text.
     * @param {Function} [options.onCancel] - Handler for Cancel/Close.
     * @param {Function} [options.onSubmit] - Handler for Submit/Accept.
     * @param {string} [options.cancelText] - Text for cancel button.
     * @param {string} [options.submitText] - Text for submit button.
     */
    showModal({header, body, onCancel, onSubmit, cancelText = "Cancel", submitText = "Confirm"}) {
        const $modal = jQuery(`
            <div class="modal-backdrop" style="position:fixed; top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.4);z-index:9999;display:flex;align-items:center;justify-content:center;">
                <div class="modal-dialog" style="background:#fff;border-radius:8px;max-width:400px;padding:2em;box-shadow:0 4px 24px #0002;min-width:300px;">
                    <div class="modal-header" style="font-weight:bold;font-size:1.2em;margin-bottom:1em;">${header}</div>
                    <div class="modal-body" style="margin-bottom:2em;">${body}</div>
                    <div class="modal-footer" style="display:flex;justify-content:flex-end;gap:1em;">
                        <button onclick="jQuery('#default-modal-container').empty()">Cancel</button>
                        <button type="button" class="btn-submit">${submitText}</button>
                    </div>
                </div>
            </div>
        `);

        $modal.find('.btn-cancel').on('click', () => {
            if (typeof onCancel === 'function') onCancel();
            $modal.remove();
        });

        $modal.find('.btn-submit').on('click', () => {
            if (typeof onSubmit === 'function') onSubmit();
            $modal.remove();
        });

        // Remove modal if user clicks outside dialog
        $modal.on('click', (e) => {
            if (e.target === $modal[0]) {
                if (typeof onCancel === 'function') onCancel();
                $modal.remove();
            }
        });

        jQuery('#default-modal-container').empty().append($modal);
    }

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

    #ensureModalContainer() {
        if (jQuery('#default-modal-container').length === 0) {
            jQuery('body').append('<div id="default-modal-container"></div>');
        }
    }

}