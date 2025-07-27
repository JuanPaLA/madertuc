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
        this.hoveredUnUsedKey = null
        this._addObserver(() => view.update(this))
    }

    /**
     *
     * @return {number}
     */
    getPanelCount() {
        return this.optimization.getPanelCount()
    }

    /**
     * @returns {number} Narrow edgebanding length in meters, rounded to 2 decimals
     */
    getTotalNarrowBandingLengthMt() {
        return Math.round((this.optimization.getTotalNarrowEdgeBandingLength() / 1000) * 100) / 100;
    }

    /**
     * @returns {number} Broad edgebanding length in meters, rounded to 2 decimals
     */
    getTotalBroadBandingLengthMt() {
        return Math.round((this.optimization.getTotalBroadEdgeBandingLength() / 1000) * 100) / 100;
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
        this.hoveredUnUsedKey && this.setHoveredUnUsedKey(null)
        this.notifyObservers(); // Will update all interested views
    }

    setHoveredUnUsedKey(unUsedKey) {
        this.hoveredUnUsedKey = unUsedKey;
        this.hoveredRowId && this.setHoveredRowId(null)
        this.notifyObservers(); // Will update all interested views
    }
}