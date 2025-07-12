console.log('DELETE ORDER')
class DeleteOrder {
    #service
    /**
     * @param {OrderService} service
     */
    constructor(service) {
        this.#service = service
    }

    /**
     *
     * @param {number} orderId
     */
    async execute(orderId) {
        return this.#service.delete(orderId);
    }
}