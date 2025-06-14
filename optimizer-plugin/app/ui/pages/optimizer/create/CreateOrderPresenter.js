class CreateOrderPresenter {
    #core;
    /**
     *
     * @param {Core} core
     */
    constructor(core) {
        this.#core = core
        this.view = new CreateOrderView(this)
        this._model = new CreateOrderViewModel(this.view)
        this._model.notifyObservers()
    }

    /**
     * @param {string} value
     */
    setProjectName(value) {
        this._model.setProjectName(value)
    }

    /**
     * @param {string} value
     */
    setCustomerNID(value) {
        this._model.setCustomerNID(value)
    }

    /**
     * @param {string} value
     */
    setCustomerName(value) {
        this._model.setCustomerName(value)
    }

    /**
     * @param {string} value
     */
    setCustomerEmail(value) {
        this._model.setCustomerEmail(value)
    }

    /**
     * @param {number} row
     * @param {number} value
     */
    setQuantityForRow(row, value) {
        this._model.setQuantityForRow(row, value)
    }

    /**
     * @param {number} row
     * @param {number} value
     */
    setBaseForRow(row, value) {
        this._model.setBaseForRow(row, value)
    }

    /**
     * @param {number} row
     * @param {number} value
     */
    setHeightForRow(row, value){
        this._model.setHeightForRow(row, value)
    }

    /**
     *
     * @param {number} row
     * @param {string} value
     */
    setGrainForRow(row, value) {
        let grain = Grain.fromString(value)
        this._model.setGrainForRow(row, grain)
    }

    /**
     * @param {string} value
     * @param {string} edge
     * @param {number} row
     */
    setBandingForEdgeInRow(value, edge, row) {
        this._model.setBandingForEdgeInRow(EdgeBanding.fromString(value), Edge.fromString(edge), row)
    }

    /**
     * @param {number} row
     * @param {string} value
     */
    setCommentsForRow(value, row) {
        value.length <= 256
            && this._model.setCommentsForRow(value, row)
    }

    addRow() {
        this._model.addNewPiece()
    }

    /**
     * @param {number} row
     */
    removeRow(row) {
        this._model.removePiece(row)
    }

    /**
     * @param {number} row
     */
    cloneRow(row) {
        this._model.cloneRow(row)
    }

    /**
     * @param {string} value
     */
    setBoardType(value) {
        let type = BoardType.fromString(value)
        this._model.setBoardType(type)
    }

    /**
     * @param {string} value
     */
    setNarrowBandingType(value) {
       let type = NarrowEdgeBanding.fromString(value)
       this._model.setNarrowBandingType(type)
    }

    /**
     * @param {string} value
     */
    setBroadBandingType(value) {
        let type = BroadEdgeBanding.fromString(value)
        this._model.setBroadBandingType(type)
    }

    /**
     * @param {int} row
     */
    selectRow(row) {
        this._model.selectPieceByRow(row)
    }

    /**
     * @param {string} side
     */
    updateSide(side) {
        this._model.updateSide(side)
    }

    async submit() {
        let isValid = this.#validateModel()
        if (!isValid) {
            alert('Orden inválida. Convalidar nombre de proyecto (no vacío) y un email correspondiente de ccliente')
            return
        }

        try {
            this._model.setLoading(true)
            const response = await this.#core.createOrder().execute(this._model);
            const id = response.data.id

            location.replace(`${location.origin}/optimizer/result/?order_id=${id}`)
        } catch (error) {
            let payload = JSON.parse(error.response)
            console.log(payload)
            this._model.setLoading(false)
            alert(payload.data.message)
        } finally {
            this._model.setLoading(false)
        }
    }

    /**
     * @param {File} file
     * @return {Promise<void>}
     */
    async createOrderFromExcel(file) {
        const formData = new FormData();
        formData.append("excel_file", file);
        formData.append("action", 'upload_order_file');

        try {
            this._model.setLoading(true);
            const response = await fetch(optimizer_params.ajax_url, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error al procesar archivo Excel');
            }

            const data = await response.json();
            this.#hydrateModelFromDto(data.data)
            console.log(data)
        } catch (e) {
            alert(e.message);
        } finally {
            this._model.setLoading(false);
        }
    }

    /**
     * Hydrates view model from backend DTO.
     * @param {object} data
     */
    #hydrateModelFromDto(data) {
        this._model.setProjectName(data.project_name);
        this._model.setCustomerNID(data.customer_nid);
        this._model.setCustomerName(data.customer_name);
        this._model.setCustomerEmail(data.customer_email);

        const board = data.board_configs ?? {};

        this._model.setBoardType(BoardType.fromString(board.type));
        if (board.narrow_banding) {
            this._model.setNarrowBandingType(NarrowEdgeBanding.fromString(board.narrow_banding));
        }
        if (board.broad_banding) {
            this._model.setBroadBandingType(BroadEdgeBanding.fromString(board.broad_banding));
        }

        // ✅ Hydrate Pieces
        const pieces = data.rows.map(row => {
            const piece = new Piece(row.row);
            piece.setQuantity(row.quantity);
            piece.setBase(row.base);
            piece.setHeight(row.height);
            piece.setGrain(row.grain);

            if (row.edge_bandings) {
                for (const [side, banding] of Object.entries(row.edge_bandings)) {
                    piece.setEdgeBanding(side, EdgeBanding.fromString(banding));
                }
            }

            piece.setComments(row.comments);
            return piece;
        });

        this._model.rows = pieces;
        this._model.notifyObservers();
    }



    /**
     * Validates the model by checking each row's validity.
     * @returns {boolean} true if all rows are valid, false otherwise.
     */
    #validateModel() {
        let isValidOrder = this._model.isValidOrder()
        let isValidFlag = true

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        let isValidaEmail= emailRegex.test(this._model.customerEmail);

        for (const row of this._model.rows) {
            if (!row.hasValidDimensions()) {
                isValidFlag = false
                break
            }
        }

        return isValidFlag && isValidOrder && isValidaEmail
    }


}

