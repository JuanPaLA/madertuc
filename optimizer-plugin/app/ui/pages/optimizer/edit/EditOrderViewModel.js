console.log('EditOrderViewModel')

class EditOrderViewModel extends DefaultViewModel {
    /**
     * @param {EditOrderVIew} view
     * @param {Order} order
     * @param {Optimization} optimization
     */
    constructor(view, order, optimization) {
        super();
        this.order = order
        this.optimization = optimization
        this.isLoading = false

        this.rows = order.rows

        this._addObserver(() => view.update(this))
    }

    /**
     * @param {boolean} value
     */
    setLoading(value) {
        this.isLoading = value
        this.notifyObservers()
    }

    addNewPiece() {
        let maxRowNumber = this.rows.reduce((max, row) => Math.max(max, row.row), 0)
        let newRowNumber = maxRowNumber + 1
        let newRow = new Piece(newRowNumber)
        this.rows.push(newRow)
        this.notifyObservers()
    }
}