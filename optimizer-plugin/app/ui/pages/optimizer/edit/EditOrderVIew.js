console.log('EditOrderVIew')

class EditOrderVIew extends DefaultView {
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
                    <td><input class="input-base ${validClass}" data-row="${piece.row}" type="number" value="${piece.base ?? ''}" min="100" max="2590" /></td>
                    <td><input class="input-height ${validClass}" data-row="${piece.row}" type="number" value="${piece.height ?? ''}" min="100" max="2590" /></td>
                    <td>
                        <select class="select-grain" data-row="${piece.row}">
                            <option value="fija" ${piece.grain === 'fija' ? 'selected' : ''}>Fija</option>
                            <option value="libre" ${piece.grain === 'libre' ? 'selected' : ''}>Libre</option>
                        </select>
                    </td>
                    
                    <td><div class="${edgeClasses}" data-row="${piece.row}"></div></td>                   
                       
                    <td><textarea class="comments" data-row="${piece.row}" maxlength="256" rows="3">${piece.comments}</textarea></td>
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
     * @param {Event} event
     */
    handleAddRows(event) {
        event.preventDefault()
        this.presenter.addRow()
    }

    setupListeners() {
        jQuery(document).on('click', '.add-rows', this.handleAddRows.bind(this))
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
}