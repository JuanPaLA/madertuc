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
    }

    /*--------PROJECT METADATA SETTERS-----------*/
    /**
     * @param {string} value
     */
    setProjectName(value) {
        this.#model.setProjectName(value)
    }

    /**
     * @param {string} value
     */
    setCustomerNID(value) {
        this.#model.setCustomerNID(value)
    }

    /**
     * @param {string} value
     */
    setCustomerName(value) {
        this.#model.setCustomerName(value)
    }

    /**
     * @param {string} value
     */
    setCustomerEmail(value) {
        this.#model.setCustomerEmail(value)
    }

    /*--------PROJECT CONFIGS SETTERS-----------*/
    /**
     * @param {string} value
     */
    setBoardType(value) {
        let type = BoardType.fromString(value)
        this.#model.setBoardType(type)
    }

    /**
     * @param {string} value
     */
    setNarrowBandingType(value) {
        let type = NarrowEdgeBanding.fromString(value)
        this.#model.setNarrowBandingType(type)
    }

    /**
     * @param {string} value
     */
    setBroadBandingType(value) {
        let type = BroadEdgeBanding.fromString(value)
        this.#model.setBroadBandingType(type)
    }



    /*--------ROW METHODS-----------*/
    addRow() {
        this.#model.addNewPiece()
    }

    /**
     * @param {int} row
     */
    selectRow(row) {
        this.#model.selectPieceByRow(row)
    }

    /**
     * @param {number} row
     */
    cloneRow(row) {
        this.#model.cloneRow(row)
    }

    /**
     * @param {number} row
     */
    removeRow(row) {
        this.#model.removePiece(row)
    }

    /*--------PIECE METHODS & SETTERS-----------*/
    /**
     * @param {number} row
     * @param {number} value
     */
    setQuantityForRow(row, value) {
        this.#model.setQuantityForRow(row, value)
    }

    /**
     * @param {number} row
     * @param {number} value
     */
    setHeightForRow(row, value){
        this.#model.setHeightForRow(row, value)
    }

    /**
     * @param {number} row
     * @param {number} value
     */
    setBaseForRow(row, value) {
        this.#model.setBaseForRow(row, value)
    }

    /**
     * @param {string} side
     */
    updateSide(side) {
        this.#model.updateSide(side)
    }

    /**
     * @param {number} row
     * @param {string} value
     */
    setCommentsForRow(value, row) {
        value.length <= 256
        && this.#model.setCommentsForRow(value, row)
    }

    /**
     *
     * @param {number} row
     * @param {string} value
     */
    setGrainForRow(row, value) {
        let grain = Grain.fromString(value)
        this.#model.setGrainForRow(row, grain)
    }

    async submit() {
        let errors = this.#model.getValidationErrors()
        if (errors.length > 0) {
            this.view.showErrorDialog(errors)
            return
        }

        try {
            this.#model.setLoading(true)
            const response = await this.#core.updateOrder().execute(this.#model);
            const id = response.data.id
            const svgString = response.data.render["1"];
            const rendersDiv = document.getElementById("renders");
            // Remove any previous renders if you want only the latest
            rendersDiv.innerHTML = svgString;
            //location.replace(`${location.origin}/optimizer/result/?order_id=${id}`)
        } catch (error) {
            console.log(error)
            this.#model.setLoading(false)
            alert(error)
        } finally {
            this.#model.setLoading(false)
        }
    }

}

