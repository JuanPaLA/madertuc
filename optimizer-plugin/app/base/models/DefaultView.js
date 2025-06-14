class DefaultView {

    /**
     * @param {
     * CreateOrderViewModel |
     * ResultOrderViewModel |
     * ResultsOrderViewModel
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
}