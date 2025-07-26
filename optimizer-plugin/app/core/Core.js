console.log('CORE LOADED')
class Core {
    #orderService

    constructor() {
        this.#orderService = new HttpOrderService()
    }

    createOrder() {
        return new CreateOrder(this.#orderService)
    }
º
    deleteOrder() {
        return new DeleteOrder(this.#orderService)
    }

    updateOrder() {
        return new UpdateOrder(this.#orderService)
    }
}