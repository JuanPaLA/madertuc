console.log('EditOrderViewModel')

class EditOrderViewModel extends DefaultViewModel {
    /**
     * @param {EditOrderVIew} view
     * @param {Order} order
     * @param {Optimization} optimization
     */
    constructor(view, order, optimization) {
        super();
        this.order = order
        this.optimization = optimization
        this.isLoading = false

        /**** @type {string}*/
        this.projectName = order.projectName
        /**** @type {string}*/
        this.customerNid = order.customerNID
        /**** @type {string}*/
        this.customerName = order.customerName
        /**** @type {string}*/
        this.customerEmail = order.customerEmail

        /**** @type {string}*/
        this.boardType = order.config.boardType
        /**** @type {Piece|null}*/
        this.selectedPiece = null
        this.narrowBanding = order.config.narrowBanding
        this.broadBanding = order.config.broadBanding

        this.rows = order.rows

        this._addObserver(() => view.update(this))
    }

    /**
     * @param {boolean} value
     */
    setLoading(value) {
        this.isLoading = value
        this.notifyObservers()
    }

    /*--------ROWS METHODS & SETTERS-----------*/
    addNewPiece() {
        let maxRowNumber = this.rows.reduce((max, row) => Math.max(max, row.row), 0)
        let newRowNumber = maxRowNumber + 1
        let newRow = new Piece(newRowNumber)
        this.rows.push(newRow)
        this.notifyObservers()
    }

    /**
     * @param {number} rowNumber
     */
    removePiece(rowNumber) {
        if (this.rows.length > 1) {
            this.rows = this.rows.filter(it => it.row !== rowNumber)
            this.notifyObservers()
        }
    }

    /**
     * @param {int} row
     */
    selectPieceByRow(row) {
        this.selectedPiece = this.rows.find(it => it.row === row)
        console.log(this.selectedPiece)
        this.notifyObservers()
    }

    /**
     * @param {number} rowNumber
     */
    cloneRow(rowNumber) {
        let row = this.#getOrCreateRow(rowNumber)
        let maxRowNumber = this.rows.reduce((max, row) => Math.max(max, row.row), 0)
        let newRowNumber = maxRowNumber + 1

        let copy = structuredClone(row)
        let newRow = new Piece(newRowNumber)
        newRow.quantity = copy.quantity
        newRow.height = copy.height
        newRow.base = copy.base
        newRow.comments = copy.comments
        newRow.grain = copy.grain
        newRow.edgeBandings = copy.edgeBandings

        this.rows.push(newRow)

        this.notifyObservers()
    }

    /*--------PROJECT METADATA SETTER-----------*/
    setProjectName(value) {
        this.projectName = this.#toSafeFilename(value);
        this.notifyObservers();
    }

    setCustomerName(value) {
        this.customerName = this.#toSafeFilename(value);
        this.notifyObservers();
    }

    setCustomerNID(value) {
        this.customerNid = value
        this.notifyObservers()
    }

    setCustomerEmail(value) {
        this.customerEmail = value
        this.notifyObservers()
        console.log(this)
    }

    /*--------PROJECT CONFIGS SETTERS-----------*/
    setBoardType(type) {
        this.boardType = type
        this.notifyObservers()
    }

    /**
     * @param {string} value
     */
    setNarrowBandingType(value) {
        this.narrowBanding = value
        this.notifyObservers()
    }

    /**
     * @param {string} value
     */
    setBroadBandingType(value) {
        this.broadBanding = value
        this.notifyObservers()
    }

    /*--------PIECE METHODS & SETTERS-----------*/
    /**
     *
     * @param {number} rowNumber
     * @param {number} value
     */
    setQuantityForRow(rowNumber, value) {
        let row = this.#getOrCreateRow(rowNumber);
        row.setQuantity(value);
        this.notifyObservers()
    }

    /**
     *
     * @param {number} rowNumber
     * @param {number} value
     */
    setHeightForRow(rowNumber, value){
        let row = this.#getOrCreateRow(rowNumber)
        row.setHeight(value)
        this.notifyObservers()
    }

    /**
     *
     * @param {number} rowNumber
     * @param {number} value
     */
    setBaseForRow(rowNumber, value) {
        let row = this.#getOrCreateRow(rowNumber)
        row.setBase(value)
        this.notifyObservers()
    }

    /**
     * @param {string} side
     */
    updateSide(side) {
        let currentSideBanding = this.selectedPiece.edgeBandings[side]
        let newSideBanding;
        switch (currentSideBanding) {
            case EdgeBanding.FINO:
                newSideBanding = EdgeBanding.GRUESO;
                break
            case EdgeBanding.GRUESO:
                newSideBanding = ''
                break
            default:
                newSideBanding = EdgeBanding.FINO
        }

        this.setBandingForEdgeInRow(newSideBanding, side, this.selectedPiece.row)
    }

    /**
     * @param {number} rowNumber
     * @param {string} value
     */
    setCommentsForRow(value, rowNumber) {
        let row = this.#getOrCreateRow(rowNumber)
        row.setComments(value)
        this.notifyObservers()
    }

    /**
     *
     * @param {number} rowNumber
     * @param {string} value
     */
    setGrainForRow(rowNumber, value) {
        let row = this.#getOrCreateRow(rowNumber)
        row.setGrain(Grain.fromString(value))
        this.notifyObservers()
    }

    /*---------------HELPER METHODS---------------*/

    getValidationErrors() {
        const errors = [];
        const errorsMap = {}
        this.errorsMap = errorsMap

        if (typeof this.projectName !== 'string' || this.projectName.trim().length === 0) {
            errors.push('Nombre de proyecto es requerido');
            errorsMap['projectName'] = 'Nombre de proyecto es requerido'
        }
        if (this.projectName.length > 100) {
            errors.push('El nombre de proyecto no puede ser mayor a 100 caracteres');
            errorsMap['projectName'] = 'El nombre de proyecto no puede ser mayor a 100 caracteres'
        }

        if (!this.customerNid || isNaN(parseInt(this.customerNid.replace('.', '')))) {
            errors.push('El DNI tiene que ser un número válido');
            errorsMap['customerNid'] = 'El DNI tiene que ser un número válido'
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this.customerEmail || !emailRegex.test(this.customerEmail)) {
            errors.push('Email de cliente no válido');
            errorsMap['customerEmail'] = 'Email de cliente no válido'
        }

        if (!this.boardType) {
            errors.push('Debes seleccionar un tipo de placa.');
            errorsMap['boardType'] = 'Debes seleccionar un tipo de placa'
        }

        let anyFino = false, anyGrueso = false;
        for (const row of this.rows) {
            for (const side of Object.keys(row.edgeBandings)) {
                if (row.edgeBandings[side] === EdgeBanding.FINO) anyFino = true;
                if (row.edgeBandings[side] === EdgeBanding.GRUESO) anyGrueso = true;
            }
        }
        if (anyFino && !this.narrowBanding) {
            errors.push('Seleccionar canto fino.');
            errorsMap['narrowBanding'] = 'Seleccionar canto fino.'
        }
        if (anyGrueso && !this.broadBanding) {
            errors.push('Seleccionar canto grueso.');
            errorsMap['broadBanding'] = 'Seleccionar canto grueso.'
        }

        this.rows.forEach((row, i) => {
            if (!row.isValid()) {
                errors.push(`Fila ${row.row} es invalida: dimensiones incorrectas.`);
            } else {
                if (!row.hasValidDimensions()) {
                    errors.push(`Row ${row.row} has invalid dimensions.`);
                }
            }
        });

        this.errorsMap = errorsMap
        this.notifyObservers()
        return errors;
    }

    /**
     * @param {string} edgeBanding
     * @param {string} edge
     * @param {number} rowNumber
     */
    setBandingForEdgeInRow(edgeBanding, edge, rowNumber) {
        let row = this.#getOrCreateRow(rowNumber)
        if (edgeBanding === EdgeBanding.FINO && !this.narrowBanding) {
            throw new Error('Debe elegir un tipo de canto FINO primero')
        }
        if (edgeBanding === EdgeBanding.GRUESO && !this.broadBanding) {
            throw new Error('Debe elegir un tipo de canto GRUESO primero')
        }
        row.setEdgeBanding(edge, edgeBanding)
        this.notifyObservers()
    }

    /**
     * Replace all symbols and accented letters with safe ASCII, then strip any disallowed file characters.
     * Allows only a-z, A-Z, 0-9, _ and -
     */
    #toSafeFilename(str) {
        let s = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        s = s.replace(/[^a-zA-Z0-9_-]/g, "_");
        s = s.replace(/_+/g, "_").replace(/^_+|_+$/g, "");
        return s;
    }

    #getOrCreateRow(rowNumber) {
        let row = this.rows.find(r => r.row === rowNumber);
        if (!row) {
            row = new Piece(rowNumber)
            this.rows.push(row)
        }
        return row
    }

}