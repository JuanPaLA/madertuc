console.log('ResultsOrderView')

class ResultsOrderView extends DefaultView {
    /**
     * {ResultsOrderPresenter}
     */
    constructor(presenter) {
        super()
        this.presenter = presenter

        this.nodes = {
            from: $('#from'),
            to: $('#to'),
            off: $('#off'),
            next: $('#next-page'),
            prev: $('#prev-page'),
            results: $('#results-list'),
            filter: $('#search-filter'),
            orderSortingDirection: $('#order-id-column'),
        }
        this.#setupListeners()
    }

    /**
     *
     * @param {ResultsOrderViewModel} model
     */
    update(model) {
        this.#renderPagination(model.pagination, model.totalCount)
        this.#renderOrders(model.orders)
        this.setLoader(model.isLoading)
        this.#renderSortingDirection(model.sortingDirection)
    }

    /**
     * @param {string} direction
     */
    #renderSortingDirection(direction) {
        this.nodes.orderSortingDirection.html(direction === 'ASC' ? '&#9650;' : '&#9660;');
    }

    /**
     * @param {Pagination} pagination
     * @param {number} totalCount
     */
    #renderPagination(pagination, totalCount) {
        console.log(pagination)
        if (totalCount === 0) {
            this.nodes.from.html(0)
            this.nodes.to.html(0)
            this.nodes.off.html(0)
            this.nodes.prev.prop('disabled', true).addClass('disabled')
            this.nodes.next.prop('disabled', true).addClass('disabled')
            return
        }

        const from = pagination.offset + 1
        const to = Math.min(pagination.offset + pagination.limit, totalCount)

        this.nodes.from.html(from)
        this.nodes.to.html(to)
        this.nodes.off.html(totalCount)

        if (pagination.offset <= 0) {
            this.nodes.prev.prop('disabled', true).addClass('disabled')
        } else {
            this.nodes.prev.prop('disabled', false).removeClass('disabled')
        }

        if (pagination.offset + pagination.limit >= totalCount) {
            this.nodes.next.prop('disabled', true).addClass('disabled')
        } else {
            this.nodes.next.prop('disabled', false).removeClass('disabled')
        }
    }

    /**
     * @param {Order[]} orders
     */
    #renderOrders(orders) {
        this.nodes.results.empty()

        orders.forEach((order, index) => {
            const row = $(`
                <tr>
                    <td>${order.id}</td>
                    <td>${order.customerName}</td>
                    <td>${order.projectName}</td>
                    <td>${order.config?.boardType?.toLowerCase()}</td>
                    <td>${this.#formatDate(order.createdAt)}</td>                    
                    <td style="display: flex; justify-content: space-evenly;">
                        <a href="/optimizer/result/?order_id=${order.id}" class="btn btn-sm">
                            <span style="color:red;">🔍</span>                            
                        </a>                       
                        <a href="/optimizer/edit/?order_id=${order.id}" class="btn btn-sm">
                            <span style="color:blue;">✏️</span>                            
                        </a>                       
                        <a class="delete-button" data-order-id="${order.id}" href="#" class="btn btn-sm" onclick="${this.#handleDeleteClick.bind(this)}">
                            <span style="color:red;">🗑️</span>                            
                        </a>                       
                    </td>

                </tr>
            `)

            this.nodes.results.append(row)
        })
    }

    async #handleDeleteClick(event) {
        event.preventDefault();
        const orderId = $(event.currentTarget).data('order-id');
        this.showModal({
            header: 'Confirmar Eliminación de orden',
            body: `Vas a proceder eliminando orden <b>#${orderId}</b>?`,
            onCancel: () => { /* Optionally do something on cancel */ },
            onSubmit: async () => {
                await this.presenter.deleteOrder(orderId);
            },
            cancelText: 'No, cancel',
            submitText: 'Yes, delete'
        });
    }



    /**
     * @param {Date|string} date
     * @returns {string}
     */
    #formatDate(date) {
        const d = (date instanceof Date) ? date : new Date(date)
        return d.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        })
    }

    /**
     * @param {Event} event
     */
    async #handleFilterInput(event) {
        let value = $(event.target).val()
        await this.presenter.setSearchFilter(value)
    }

    async #handleNextPage() {
        await this.presenter.loadNextPage()
    }

    async #handlePreviousPage() {
        await this.presenter.loadPreviousPage()
    }

    /**
     * @param {Event} event
     * @return {Promise<void>}
     */
    async #handleSortingDirectionChange(event) {
        await this.presenter.updateSortingDirection()
    }

    #setupListeners() {
        this.nodes.next.on('click', this.#handleNextPage.bind(this))
        this.nodes.prev.on('click', this.#handlePreviousPage.bind(this))
        this.nodes.filter.on('input', this.#handleFilterInput.bind(this))
        this.nodes.orderSortingDirection.on('click', this.#handleSortingDirectionChange.bind(this))
        $(document).on('click', '.delete-button', this.#handleDeleteClick.bind(this))
    }
}