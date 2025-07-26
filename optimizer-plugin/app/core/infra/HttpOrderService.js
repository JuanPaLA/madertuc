console.log('HTTP ORDER SERVICE')

class HttpOrderService extends OrderService {

    constructor() { super() }

    /**
     * @param {CreateOrderViewModel} model
     * @returns {Promise<object>}
     */
    async create(model) {
        const payload = CreateOrderRequest.fromModel(model)
        const action = 'create_order'
        const endpoint = ubix_params.ajax_url

        const data = {
            action: action,
            payload: payload
        }

        return new Promise((resolve, reject) => {
            jQuery.ajax({
                url: endpoint,
                method: 'POST',
                data: data,
                action: action,
                success: function(response) {
                    resolve(response)
                },
                error: function(xhr, status, error) {
                    reject({ status, error, response: xhr.responseText })
                }
            })
        })
    }

    /**
     * @param {EditOrderViewModel} model
     * @returns {Promise<object>}
     */
    async update(model) {
        const payload = UpdateOrderRequest.fromModel(model)
        const action = 'update_order'
        const endpoint = ubix_params.ajax_url

        const data = {
            action: action,
            payload: payload
        }

        return new Promise((resolve, reject) => {
            jQuery.ajax({
                url: endpoint,
                method: 'POST',
                data: data,
                action: action,
                success: function(response) {
                    resolve(response)
                },
                error: function(xhr, status, error) {
                    reject({ status, error, response: xhr.responseText })
                }
            })
        })
    }

    /**
     * @param {number} orderId
     * @returns {Promise<object>}
     */
    async delete(orderId) {
        const payload = { order_id : orderId }
        let endpoint  =  ubix_params.ajax_url
        let action  =  'delete_order'

        const data = {
            action: action,
            payload: payload
        }

        return new Promise((resolve, reject) => {
            jQuery.ajax({
                url: endpoint,
                method: 'POST',
                data: data,
                action: action,
                success: function(response) {
                    resolve(response)
                },
                error: function(xhr, status, error) {
                    reject({ status, error, response: xhr.responseText })
                }
            })
        })
    }


    /**
     * @param {CreateOrderViewModel} model
     */
    #toRequest(model) {
        return {
            project_name: model.projectName,
            customer_nid: model.customerNid,
            customer_name: model.customerName,
            customer_email: model.customerEmail,
            rows: model.rows.map(row => row.toJSON() ),
            board_configs: {
                type: model.boardType,
                narrow_banding: model.narrowBanding,
                broad_banding: model.broadBanding
            }
        }
    }
}
