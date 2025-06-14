console.log('CORE LOADED')
class Core {
    #orderService

    constructor() {
        this.#orderService = new HttpOrderService()
    }

    createOrder() {
        return new CreateOrder(this.#orderService)
    }
}