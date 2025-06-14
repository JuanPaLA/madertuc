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