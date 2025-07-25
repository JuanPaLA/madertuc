console.log('ResultOrderViewModel')

class ResultOrderViewModel extends DefaultViewModel {
    /**
     *
     * @param {ResultOrderView} view
     * @param {Order} order
     * @param {Optimization} optimization
     */
    constructor(view, order, optimization) {
        super();
        this.order = order
        this.optimization = optimization
        this.isLoading = false
        this.hoveredRowId = null
        this._addObserver(() => view.update(this))
    }

    /**
     * @param {boolean} value
     */
    setLoading(value) {
        this.isLoading = value
        this.notifyObservers()
    }

    setHoveredRowId(rowId) {
        this.hoveredRowId = rowId;
        this.notifyObservers(); // Will update all interested views
    }
}