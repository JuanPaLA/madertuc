console.log('ResultOrderPresenter')
class ResultOrderPresenter {
    #model;
    /**
     *
     * @param {Order} order
     * @param {Optimization} optimization
     */
    constructor(order, optimization) {
        this.view = new ResultOrderView(this)
        this.#model = new ResultOrderViewModel(this.view, order, optimization)
        this.#model.notifyObservers()

        this.requestOrderPdf()
    }

    /**
     * Opens the generated PDF in a new browser tab.
     */
    requestOrderPdf() {
        const url = `${params.ajax_url}?action=generate_order_pdf&order_id=${this.#model.order.id}`;
        window.open(url, '_blank');
    }
}