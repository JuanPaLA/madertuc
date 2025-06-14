console.log('HTTP ORDER SERVICE')

class HttpOrderService extends OrderService {
    #endpoint;
    #action;

    constructor() {
        super()
        this.#endpoint = optimizer_params.ajax_url
        this.#action =  'create_order'
    }

    /**
     * @param {CreateOrderViewModel} model
     * @returns {Promise<object>}
     */
    async create(model) {
        const payload = this.#toRequest(model)

        const data = {
            action: this.#action,
            payload: payload
        }

        return new Promise((resolve, reject) => {
            let self = this
            jQuery.ajax({
                url: self.#endpoint,
                method: 'POST',
                data: data,
                action: self.#action,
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
     *
     * @param {CreateOrderViewModel} model
     */
    #toRequest(model) {
        return {
            project_name: model.projectName,
            customer_nid: model.customerNID,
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
