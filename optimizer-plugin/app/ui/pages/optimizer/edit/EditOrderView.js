console.log('EditOrderVIew')

class EditOrderView extends DefaultView {
    /**
     * @param {EditOrderPresenter} presenter
     */
    constructor(presenter) {
        super();
        this.presenter = presenter
        this.nodes = {
            list: jQuery('#rows-list'),
            projectName: jQuery('#project-name'),
            customerNid: jQuery('#customer-nid'),
            customerName: jQuery('#customer-name'),
            customerEmail: jQuery('#customer-email'),
            boardType: jQuery('#board-type'),
            narrowBanding: jQuery('#narrow-banding'),
            broadBanding: jQuery('#broad-banding'),
            createdAt: jQuery('#created-at'),
            updatedAt: jQuery('#updated-at'),
            edgesModal: jQuery('#edges-modal'),
            edgeSelector: jQuery('#edge-selector'),
            errorModal: jQuery('#error-modal'),
            optimizar: jQuery('#optimizar'),
        }
        this.renderConfigOptionTypes()
        this.setupListeners()
    }

    /**
     *
     * @param {EditOrderViewModel} model
     */
    update(model) {
        this.renderProjectDetails(model.order)
        this.renderRows(model.rows)
        this.renderConfigDetails(model.order)
        this.renderModalDetails(model.selectedPiece)
        this.renderEdges(model.selectedPiece, model.broadBanding, model.narrowBanding)
        this.setLoader(model.isLoading)
    }

    /**
     * @param {Order} order
     */
    renderProjectDetails(order) {
        this.nodes.projectName.val(order.projectName)
        this.nodes.customerName.val(order.customerName)
        this.nodes.customerNid.val(order.customerNID)
        this.nodes.customerEmail.val(order.customerEmail)
        this.nodes.createdAt.val(order.createdAt)
        this.nodes.updatedAt.val(order.updatedAt)
        this.nodes.boardType.val(order.config.boardType)
        this.nodes.narrowBanding.val(order.config.narrowBanding)
        this.nodes.broadBanding.val(order.config.broadBanding)
    }

    /**
     * @param {Piece[]} rows
     */
    renderRows(rows) {

        this.nodes.list.empty()

        rows.forEach(piece => {
            let validClass = (!piece.isValid()) ? 'invalid' : '';
            let edgeClasses = this.#getEdgeVisualizationClasses(piece);

            const rowHtml = `
                <tr data-row="${piece.row}">
                    <td>${piece.row}</td>
                    <td><input class="input-quantity" data-row="${piece.row}" type="number" value="${piece.quantity ?? ''}" min="1" max="100"/></td>
                    <td><input class="input-height ${validClass}" data-row="${piece.row}" type="number" value="${piece.height ?? ''}" min="100" max="2590" /></td>
                    <td><input class="input-base ${validClass}" data-row="${piece.row}" type="number" value="${piece.base ?? ''}" min="100" max="2590" /></td>
                    <td>
                        <select class="select-grain" data-row="${piece.row}">
                            <option value="fija" ${piece.grain === 'fija' ? 'selected' : ''}>Fija</option>
                            <option value="libre" ${piece.grain === 'libre' ? 'selected' : ''}>Libre</option>
                        </select>
                    </td>
                    
                    <td><textarea class="comments" data-row="${piece.row}" maxlength="256" rows="3">${piece.comments}</textarea></td>
                    
                    <td><div class="${edgeClasses}" data-row="${piece.row}"></div></td>                   
                       
                    <td>                   
                      <a href="#" data-row="${piece.row}" class="clone-row" title="Copiar fila">
                        <span style="color:blue;">📄</span>
                      </a>
                      <a href="#" data-row="${piece.row}" class="remove-row" title="Eliminar fila">
                        <span style="color:red;">🗑️</span>
                      </a>                       
                    </td>
                </tr>
            `;
            this.nodes.list.append(rowHtml)
        });
    }

    /**
     *
     * @param {Order} order
     */
    renderConfigDetails(order) {
        this.nodes.boardType.val(order?.config.boardType)
        this.nodes.narrowBanding.val(order?.config.narrowBanding)
        this.nodes.broadBanding.val(order?.config.broadBanding)
    }

    renderConfigOptionTypes() {
        this.nodes.boardType.empty();
        Object.entries(BoardType).forEach(([key, value]) => {
            if (key === 'fromString') return; // Skip utility method
            const option = jQuery('<option>', {
                value: value,
                text: value,
            });

            this.nodes.boardType.append(option);
        });

        Object.entries(NarrowEdgeBanding).forEach(([key, value]) => {
            if (key === 'fromString') return; // Skip utility method
            const option = jQuery('<option>', {
                value: value,
                text: value,
            });
            this.nodes.narrowBanding.append(option);
        });

        Object.entries(BroadEdgeBanding).forEach(([key, value]) => {
            if (key === 'fromString') return; // Skip utility method
            const option = jQuery('<option>', {
                value: value,
                text: value,
            });
            this.nodes.broadBanding.append(option);
        });
    }

    /**
     *
     * @param {Piece|null} piece
     * @param {string} broadEdgeBanding
     * @param {string} narrowEdgeBanding
     */
    renderEdges(piece, broadEdgeBanding, narrowEdgeBanding) {
        if (piece) {
            let edgeClasses = this.getEdgeVisualizationClasses(piece);
            this.nodes.edgeSelector.html('')
            this.nodes.edgeSelector.append(`
                <div class="${edgeClasses}" style="height: 100px; width: 100px;"> </div>
            `)
            this.nodes.narrowBanding.html(narrowEdgeBanding)
            this.nodes.broadBanding.html(broadEdgeBanding)
        }
    }

    /**
     *
     * @param {Piece|null} piece
     */
    renderModalDetails(piece) {
        if (piece) {
            jQuery('.edge-border.top-border').empty()
            jQuery('.edge-border.top-border').append(`<div style="display: flex;justify-content: center;height: 127%; align-items: anchor-center;"><p>${piece.base}mm</p></div>`)
            jQuery('.edge-border.right-border').empty()
            jQuery('.edge-border.right-border').append(`<div style="display: flex;justify-content: flex-end;"><p>${piece.height}mm</p></div>`)
        }
    }

    /*--------ROWS HANDLERS-----------*/
    /**
     * @param {Event} event
     */
    handleAddRows(event) {
        event.preventDefault()
        this.presenter.addRow()
    }

    handleRemoveRow(event) {
        event.preventDefault()
        event.stopPropagation()

        const row = parseInt(jQuery(event.target).closest('.remove-row').attr('data-row'))
        if (!isNaN(row)) {
            this.presenter.removeRow(row)
        }
    }

    /**
     *
     * @param {Event} event
     */
    handleCloneRow(event) {
        event.preventDefault()
        const row = parseInt(jQuery(event.target).closest('.clone-row').attr('data-row'))
        this.presenter.cloneRow(row)
    }

    /*--------PROJECT METADATA HANDLER-----------*/
    /**
     * {Event} event
     */
    handleProjectNameChange(event) {
        event.preventDefault()
        let value = $(event.target).val()
        this.presenter.setProjectName(value)
    }

    /**
     * {Event} event
     */
    handleCustomerNIDChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setCustomerNID(value)
    }

    /**
     * {Event} event
     */
    handleCustomerNameChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setCustomerName(value)
    }

    /**
     * {Event} event
     */
    handleCustomerEmailChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setCustomerEmail(value)
    }


    /*--------PROJECT CONFIGS HANDLERS-----------*/
    /**
     * {Event} event
     */
    handleBoardTypeChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setBoardType(value)
    }

    /**
     *
     * @param {Event} event
     */
    handleNarrowBandingChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setNarrowBandingType(value)
    }

    /**
     *
     * @param {Event} event
     */
    handleBroadBandingChange(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        this.presenter.setBroadBandingType(value)
    }

    /**
     * @param {Event} event
     */
    handleOpenEdgesModal(event) {
        event.preventDefault()
        let row = parseInt(jQuery(event.target).attr('data-row'))
        if (isNaN(row)) return
        this.nodes.edgesModal[0].showModal()
        this.presenter.selectRow(row)
    }

    /*--------PIECE HANDLERS-----------*/
    /**
     * @param {Event} event
     */
    handleQuantityInput(event) {
        event.preventDefault()
        let value = parseInt(jQuery(event.target).val())
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setQuantityForRow(row, value)
    }

    /**
     * @param {Event} event
     */
    handleHeightInput(event) {
        event.preventDefault()
        let value = parseInt(jQuery(event.target).val())
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setHeightForRow(row, value)
    }

    /**
     * @param {Event} event
     */
    handleEdgeBorderSelection(event) {
        let side = jQuery(event.target).attr('data-side')

        try {
            this.presenter.updateSide(side)
        } catch (e) {
            this.handleErrorModal(e)
        }
    }

    /**
     * @param {Event} event
     */
    handleBaseInput(event) {
        event.preventDefault()
        let value = parseInt(jQuery(event.target).val())
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setBaseForRow(row, value)
    }

    /**
     * @param {Event} event
     */
    handleCommentsInput(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setCommentsForRow(value, row)
    }

    /**
     * @param {Event} event
     */
    handleSelectGrain(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setGrainForRow(row, value)
    }

    /**
     * {Event} event
     */
    async handleOptimizarSubmit(event) {
        event.preventDefault()
        await this.presenter.submit()
    }

    setupListeners() {
        /*--------PROJECT METADATA HANDLERS-----------*/
        this.nodes.projectName.on('change', this.handleProjectNameChange.bind(this))
        this.nodes.customerNid.on('change', this.handleCustomerNIDChange.bind(this))
        this.nodes.customerName.on('change', this.handleCustomerNameChange.bind(this))
        this.nodes.customerEmail.on('change', this.handleCustomerEmailChange.bind(this))
        /*--------PROJECT CONFIGS HANDLERS-----------*/
        this.nodes.boardType.on('change',  this.handleBoardTypeChange.bind(this))
        jQuery(document).on('click', '.edge-box', this.handleOpenEdgesModal.bind(this))
        this.nodes.narrowBanding.on('change',  this.handleNarrowBandingChange.bind(this))
        this.nodes.broadBanding.on('change',  this.handleBroadBandingChange.bind(this))
        /*--------ROWS HANDLERS-----------*/
        jQuery(document).on('click', '.add-rows', this.handleAddRows.bind(this))
        jQuery(document).on('click', '.remove-row', this.handleRemoveRow.bind(this))
        jQuery(document).on('click', '.clone-row', this.handleCloneRow.bind(this))
        /*--------PIECE HANDLERS-----------*/
        jQuery(document).on('change', '.input-quantity', this.handleQuantityInput.bind(this))
        jQuery(document).on('change', '.input-height', this.handleHeightInput.bind(this))
        jQuery(document).on('change', '.input-base', this.handleBaseInput.bind(this))
        jQuery(document).on('click', '.edge-border', this.handleEdgeBorderSelection.bind(this))
        jQuery(document).on('change', '.comments', this.handleCommentsInput.bind(this))
        jQuery(document).on('change', '.select-grain', this.handleSelectGrain.bind(this))
        /*--------SUBMIT------- */
        this.nodes.optimizar.on('click', this.handleOptimizarSubmit.bind(this))
    }

    /**
     * Returns a jQuery-compatible class string for edge visualization
     * @param {Piece} piece - The piece object
     * @returns {string} Class string for the edge visualization (e.g. "edge-box edge-top-grueso edge-right-fino")
     */
    #getEdgeVisualizationClasses(piece) {
        let classes = 'edge-box';

        // Add appropriate classes based on the piece's edge banding configuration
        for (const [edge, value] of Object.entries(piece.edgeBandings)) {
            if (value === EdgeBanding.GRUESO) {
                classes += ` edge-${edge}-grueso`;
            } else if (value === EdgeBanding.FINO) {
                classes += ` edge-${edge}-fino`;
            } else {
                classes += ` edge-${edge}-none`;
            }
        }

        return classes;
    }

    /**
     * Returns a jQuery-compatible class string for edge visualization
     * @param {Piece} piece - The piece object
     * @returns {string} Class string for the edge visualization (e.g. "edge-box edge-top-grueso edge-right-fino")
     */
    getEdgeVisualizationClasses(piece) {
        let classes = 'edge-box';

        // Add appropriate classes based on the piece's edge banding configuration
        for (const [edge, value] of Object.entries(piece.edgeBandings)) {
            if (value === EdgeBanding.GRUESO) {
                classes += ` edge-${edge}-grueso`;
            } else if (value === EdgeBanding.FINO) {
                classes += ` edge-${edge}-fino`;
            } else {
                classes += ` edge-${edge}-none`;
            }
        }

        return classes;
    }

    /**
     *
     * @param {Error} error
     */
    handleErrorModal(error) {
        this.nodes.errorModal.find('p').text(error.message)
        this.nodes.errorModal[0].showModal()
    }

    /**
     * Displays an error dialog with a list of errors.
     * @param {string[]} errors
     */
    showErrorDialog(errors) {
        const $modal = this.nodes.errorModal;
        const $list = jQuery('<ul></ul>');
        errors.forEach(msg => $list.append(`<li>${msg}</li>`));
        $modal.find('p').empty().append($list);
        $modal[0].showModal();
    }

}