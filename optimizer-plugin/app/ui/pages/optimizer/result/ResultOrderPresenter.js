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
    }

    setHoveredRowId(rowId) {
        this.#model.setHoveredRowId(rowId)
    }

    setHoveredUnUsedKey(unUsedKey) {
        this.#model.setHoveredUnUsedKey(unUsedKey)
    }
}