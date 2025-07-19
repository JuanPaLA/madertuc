class CreateOrderView extends DefaultView {
    /**
     * @param {CreateOrderPresenter} presenter
     */
    constructor(presenter) {
        super();
        this.presenter = presenter;
        this.nodes = {
            table: jQuery('#list-table'),
            list: jQuery('#rows-list'),
            projectName: jQuery('#project-name'),
            customerNid: jQuery('#customer-nid'),
            customerName: jQuery('#customer-name'),
            customerEmail: jQuery('#customer-email'),
            optimizar: jQuery('#optimizar'),
            boardType: jQuery('#board-type'),
            narrowBanding: jQuery('#narrow-banding'),
            broadBanding: jQuery('#broad-banding'),
            errorModal: jQuery('#error-modal'),
            edgesModal: jQuery('#edges-modal'),
            edgeSelector: jQuery('#edge-selector'),
            edgeFino: jQuery('#edge-fino'),
            edgeGrueso: jQuery('#edge-grueso'),
            fileInput: jQuery('#excel-upload'),
            fileUploadBtn: jQuery('#upload-and-create-order')
        }
        this.currentTabIndex = 0;
        this.tabOrderRefs = []; // will store selectors or row/field keys
        this._setupListeners();
        this.init()
    }

    init() {
        this.renderConfigOptionTypes()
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
     * @param {CreateOrderViewModel} model
     */
    update(model) {
        this.renderProjectDetails(model)
        this.renderConfigDetails(model)
        this.renderRows(model.rows)
        this.renderEdges(model.selectedPiece, model.broadBanding, model.narrowBanding)
        this.setLoader(model.isLoading)
        this.renderModalDetails(model.selectedPiece)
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

    /**
     *
     * @param {CreateOrderViewModel} model
     */
    renderProjectDetails(model) {
        this.nodes.projectName
            .val(model.projectName)
            .toggleClass('input-error', !!model.errorsMap.projectName)
        this.nodes.customerNid
            .val(model.customerNid)
            .toggleClass('input-error', !!model.errorsMap.customerNid)
        this.nodes.customerName
            .val(model.customerName)
            .toggleClass('input-error', !!model.errorsMap.customerName)
        this.nodes.customerEmail
            .val(model.customerEmail)
            .toggleClass('input-error', !!model.errorsMap.customerEmail)
    }

    /**
     *
     * @param {CreateOrderViewModel} model
     */
    renderConfigDetails(model) {
        this.nodes.boardType
            .val(model.boardType)
            .toggleClass('input-error', !!model.errorsMap.boardType)
        this.nodes.narrowBanding
            .val(model.narrowBanding)
            .toggleClass('input-error', !!model.errorsMap.narrowBanding)
        this.nodes.broadBanding
            .val(model.broadBanding)
            .toggleClass('input-error', !!model.errorsMap.broadBanding)
    }

    /**
     *
     * @param {Piece[]} rows
     */
    renderRows(rows) {
        this.nodes.list.empty();
        this.tabOrderRefs = [];
        let tabIndexCounter = 1;

        rows.forEach(piece => {
            const quantityRef = `${piece.row}-quantity`;
            const baseRef = `${piece.row}-base`;
            const heightRef = `${piece.row}-height`;
            const commentsRef = `${piece.row}-comments`;

            this.tabOrderRefs.push(quantityRef, baseRef, heightRef, commentsRef);

            let validClass = (!piece.isValid()) ? 'input-error' : '';
            let edgeClasses = this.getEdgeVisualizationClasses(piece);

            const rowHtml = `
                <tr data-row="${piece.row}">
                    <td>${piece.row}</td>
                    <td><input tabindex="${tabIndexCounter++}" class="input-quantity" data-row="${piece.row}" type="number" value="${piece.quantity ?? ''}" min="1" max="100"/></td>
                    <td><input tabindex="${tabIndexCounter++}" class="input-height ${validClass}" data-row="${piece.row}" type="number" value="${piece.height ?? ''}" min="100" max="2590" /></td>
                    <td><input tabindex="${tabIndexCounter++}" class="input-base ${validClass}" data-row="${piece.row}" type="number" value="${piece.base ?? ''}" min="100" max="2590" /></td>
                    <td>
                        <select class="select-grain" data-row="${piece.row}" tabindex="${tabIndexCounter++}" >
                            <option value="fija" ${piece.grain === 'fija' ? 'selected' : ''}>Fija</option>
                            <option value="libre" ${piece.grain === 'libre' ? 'selected' : ''}>Libre</option>
                        </select>
                    </td>
                    
                    <td><textarea tabindex="${tabIndexCounter++}" class="comments" data-row="${piece.row}" maxlength="256" rows="3">${piece.comments}</textarea></td>
                    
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
            this.nodes.edgeFino.html(narrowEdgeBanding)
            this.nodes.edgeGrueso.html(broadEdgeBanding)
        }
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
    handleBaseInput(event) {
        event.preventDefault()
        let value = parseInt(jQuery(event.target).val())
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setBaseForRow(row, value)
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
    handleSelectGrain(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        let row = parseInt(jQuery(event.target).attr('data-row'))

        this.presenter.setGrainForRow(row, value)
    }

    /**
     * @param {Event} event
     */
    handleSelectEdge(event) {
        event.preventDefault()
        let value = jQuery(event.target).val()
        let edge = jQuery(event.target).attr('data-edge')
        let row = parseInt(jQuery(event.target).attr('data-row'))

        try {
            this.presenter.setBandingForEdgeInRow(value, edge, row)
        } catch (e) {
            this.handleErrorModal(e)
        }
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


    /**
     *
     * @param {Event} event
     */
    handleCloneRow(event) {
        event.preventDefault()
        const row = parseInt(jQuery(event.target).closest('.clone-row').attr('data-row'))
        this.presenter.cloneRow(row)
    }

    /**
     * {Event} event
     */
    async handleOptimizarSubmit(event) {
        event.preventDefault()
        await this.presenter.submit()
    }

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
    async handleExcelUpload(event) {
        event.preventDefault();

        const file = this.nodes.fileInput[0]?.files[0];
        if (!file) {
            return this.handleErrorModal(new Error("Por favor selecciona un archivo Excel."));
        }

        await this.presenter.createOrderFromExcel(file);
    }

    handleTabKey(event) {
        if (event.key === "Tab") {
            // Get current tab ref
            const currentRef = event.target.getAttribute('data-tab-ref');
            let idx = this.tabOrderRefs.indexOf(currentRef);

            // Determine direction
            const isBackward = event.shiftKey;
            let newIdx = idx + (isBackward ? -1 : 1);

            // Clamp or wrap as needed
            if (newIdx < 0) newIdx = this.tabOrderRefs.length - 1;
            if (newIdx >= this.tabOrderRefs.length) newIdx = 0;

            this.currentTabIndex = newIdx;
        }
    }



    _setupListeners() {
        jQuery(document).on('change', '.input-quantity', this.handleQuantityInput.bind(this))
        jQuery(document).on('change', '.input-base', this.handleBaseInput.bind(this))
        jQuery(document).on('change', '.input-height', this.handleHeightInput.bind(this))
        jQuery(document).on('change', '.select-grain', this.handleSelectGrain.bind(this))
        jQuery(document).on('change', '.select-edge', this.handleSelectEdge.bind(this))
        jQuery(document).on('click', '.clone-row', this.handleCloneRow.bind(this))
        jQuery(document).on('change', '.comments', this.handleCommentsInput.bind(this))
        jQuery(document).on('click', '.add-rows', this.handleAddRows.bind(this))
        jQuery(document).on('click', '.remove-row', this.handleRemoveRow.bind(this))
        this.nodes.projectName.on('change', this.handleProjectNameChange.bind(this))
        this.nodes.customerNid.on('change', this.handleCustomerNIDChange.bind(this))
        this.nodes.customerName.on('change', this.handleCustomerNameChange.bind(this))
        this.nodes.customerEmail.on('change', this.handleCustomerEmailChange.bind(this))
        this.nodes.boardType.on('change',  this.handleBoardTypeChange.bind(this))
        this.nodes.narrowBanding.on('change',  this.handleNarrowBandingChange.bind(this))
        this.nodes.broadBanding.on('change',  this.handleBroadBandingChange.bind(this))
        jQuery(document).on('click', '.edge-box', this.handleOpenEdgesModal.bind(this))
        jQuery(document).on('click', '.edge-border', this.handleEdgeBorderSelection.bind(this))
        this.nodes.optimizar.on('click', this.handleOptimizarSubmit.bind(this))
        this.nodes.fileUploadBtn.on('click', this.handleExcelUpload.bind(this));
        jQuery(document).on('keydown', '.input-quantity, .input-base, .input-height, .comments', this.handleTabKey.bind(this));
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

}