console.log('EditOrderPresenter')

class EditOrderPresenter {
    #core;
    #model;
    #view;

    /**
     * @param {Order} order
     * @param {Optimization} optimization
     * @param {Core} core
     */
    constructor(core, order, optimization, ) {
        this.#core = core
        this.#view = new EditOrderVIew(this)
        this.#model = new EditOrderViewModel(this.#view,order, optimization)

        this.#model.notifyObservers()
        console.log(this)
    }

    addRow() {
        this.#model.addNewPiece()
    }
}

