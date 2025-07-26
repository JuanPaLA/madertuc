console.log('CREATE ORDER')
class CreateOrder {
    #service
    /**
     * @param {OrderService} service
     */
    constructor(service) {
        this.#service = service
    }

    /**
     *
     * @param {CreateOrderViewModel} model
     */
    async execute(model) {
        return this.#service.create(model);
    }
}

class CreateOrderRequest {
    /**
     * @param {CreateOrderViewModel} model
     */
    static fromModel(model) {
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