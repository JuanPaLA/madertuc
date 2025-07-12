console.log('ResultsOrderPresenter')

class ResultsOrderPresenter {
    view;
    #model;
    #core;
    /**
     * @param {Core} core
     * @param {Order[]} orders
     * @param {Pagination} pagination
     * @param {number} totalCount
     */
    constructor(core, orders, pagination, totalCount) {
        this.#core = core
        this.view = new ResultsOrderView(this)
        this.#model = new ResultsOrderViewModel(this.view, orders, pagination, totalCount)

        this.#model.notifyObservers()
    }

    async setSearchFilter(value) {
        this.#model.setSearchFilter(value)
        await this.fetch()
    }

    /**
     * Loads the next page of results
     */
    loadNextPage() {
        this.#model.setNextPage();
        return this.fetch();
    }

    /**
     * Loads the previous page of results
     */
    loadPreviousPage() {
        this.#model.setPrevPage()
        return this.fetch();
    }

    async updateSortingDirection() {
        this.#model.updateSortingDirection()
        await this.fetch()
    }

    /**
     *
     * @param {number} orderId
     * @return {Promise<void>}
     */
    async deleteOrder(orderId) {
        try {
            this.#model.setLoading(true)
            await this.#core.deleteOrder().execute(orderId)
        } catch (e) {
            this.#model.setLoading(false)
            alert(e)
        } finally {
            this.#model.setLoading(false)
            await this.fetch()
        }
    }

    /**
     * Fetches pending samples from the server
     * @returns {Promise<Object>} - Promise resolving to fetched data
     */
    async fetch() {
        try {
            this.#model.setLoading(true)
            const formData = new FormData();
            formData.append('action', 'search_orders')
            formData.append('pagination[limit]', this.#model.pagination.limit)
            formData.append('pagination[offset]', this.#model.pagination.offset)
            formData.append('search_filter', this.#model.searchFilter ?? '')
            formData.append('sorting_direction', this.#model.sortingDirection)

            let url = `${PUBLIC_URL}/wp-admin/admin-ajax.php`
            const response = await fetch(url, {
                method: 'POST',
                credentials: 'same-origin',
                body: formData
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.data?.message || 'Failed to fetch pending samples');

            let items = data.data.items
            let totalCount = parseInt(data.data.total_count)

            this.#model.setOrders(Order.mapList(items))
            this.#model.setTotalCount(totalCount)
        } catch (error) {
            this.#model.setLoading(false)
            alert('Error fetching pending orders:', error);
        } finally {
            this.#model.setLoading(false)
        }
    }
}

