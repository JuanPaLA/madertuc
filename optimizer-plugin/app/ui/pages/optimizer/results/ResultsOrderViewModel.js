console.log('ResultsOrderViewModel')

class ResultsOrderViewModel extends DefaultViewModel {
    /**
     *
     * @param {ResultsOrderView} view
     * @param {Order[]} orders
     * @param {Pagination} pagination
     * @param {number} totalCount
     */
    constructor(view, orders, pagination, totalCount) {
        super()
        this.orders = orders
        this.pagination = pagination
        this.totalCount = totalCount
        this.isLoading = false
        this.searchFilter = ''
        this.sortingDirection = 'DESC'

        this._addObserver(() => view.update(this))
    }

    /**
     * @param {string} direction
     */
    setSortingDirection(direction) {
        if (!['ASC', 'DESC'].includes(direction.toUpperCase())) return
        this.sortingDirection = direction
        this.notifyObservers()
    }

    updateSortingDirection() {
        this.sortingDirection === 'ASC'
            ? this.setSortingDirection('DESC')
            : this.setSortingDirection('ASC')
        this.notifyObservers()
    }

    /**
     * @param {string} value
     */
    setSearchFilter(value) {
        this.searchFilter = value
        this.notifyObservers()
    }

    /**
     * @param {boolean} value
     */
    setLoading(value) {
        this.isLoading = value
        this.notifyObservers()
    }

    setNextPage() {
        this.pagination = this.pagination.next()
    }

    /**
     * @param {number} totalCount
     */
    setTotalCount(totalCount) {
        this.totalCount = totalCount
    }

    setPrevPage() {
        this.pagination = this.pagination.goBack()
    }

    /**
     * @param {Order[]} orders
     */
    setOrders(orders) {
        this.orders = orders
        this.notifyObservers()
    }

}