console.log('ResultOrderView')

class ResultOrderView extends DefaultView {
    /**
     * @param {ResultOrderPresenter} presenter
     */
    constructor(presenter) {
        super()
        this.presenter = presenter

        this.nodes = {
            projectName: jQuery('#project-name'),
            customerName: jQuery('#customer-name'),
            customerNID: jQuery('#customer-nid'),
            customerEmail: jQuery('#customer-email'),
            boardType: jQuery('#board-type'),
            narrowBanding: jQuery('#narrow-banding'),
            broadBanding: jQuery('#broad-banding'),
            createdAt: jQuery('#created-at'),
            updatedAt: jQuery('#updated-at'),
            requestList: jQuery('#request-list'),
            resultList: jQuery('#optimized-pieces'),
            svgContainer: jQuery('#svg-container'),
            headerPrintButton: jQuery('#header-print-button'),
            headerExcelButton: jQuery('#header-excel-button'),
        }

        this.pdfRenderer = new PDFRendererView()
        this.panelDetailRenderer = new PanelDetailView()

        this.#setupListeners()
    }

    /**
     * @param {ResultOrderViewModel} model
     */
    update(model) {
        this.renderProjectDetails(model.order)
        this.renderRequestedPieces(model.order.rows)
        this.renderOptimizationResults(model.optimization)
        this.renderPanelDetails(model)
        this.setLoader(model.isLoading)
        this.renderPrintButton(model)
        this.#renderDownloadOrderExcelInstruction(model.order)
    }

    /**
     * @param {Order} order
     */
    #renderDownloadOrderExcelInstruction(order) {
        this.nodes.headerExcelButton.attr(
            'href',
            `${PUBLIC_URL}/wp-admin/admin-ajax.php?action=download_order_file&order_id=${encodeURIComponent(order.id)}`
        )
    }

    /**
     * Triggers the PDF download/print logic
     * @param {ResultOrderViewModel} model
     */
    #triggerPDFDownload(model) {
        const printContent = this.pdfRenderer.render(model);
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();

        printWindow.onload = () => {
            printWindow.print();
            printWindow.close();
        };
    }

    /**
     * @param {ResultOrderViewModel} model
     */
    renderPrintButton(model) {
        const $button = jQuery('<button>')
            .text('Imprimir Orden de trabajo')
            .on('click', () => this.#triggerPDFDownload(model));

        this._printButton = $button; // store for reuse
        this.nodes.resultList.append($button);
    }

    /**
     * @param {Order} order
     */
    renderProjectDetails(order) {
        this.nodes.projectName.text(order.projectName)
        this.nodes.customerName.text(order.customerName)
        this.nodes.customerNID.text(order.customerNID)
        this.nodes.customerEmail.text(order.customerEmail)
        this.nodes.createdAt.text(order.createdAt)
        this.nodes.updatedAt.text(order.updatedAt)
        this.nodes.boardType.text(order.config.boardType)
        this.nodes.narrowBanding.text(order.config.narrowBanding)
        this.nodes.broadBanding.text(order.config.broadBanding)
    }

    /**
     *
     * @param {Piece[]} batches
     */
    renderRequestedPieces(batches) {
        this.nodes.requestList.empty()

        batches.forEach((piece, index) => {
            let edgeClasses = this.getEdgeVisualizationClasses(piece);
            let visualization = `<div class="${edgeClasses}"></div>`;
            const rowHtml = `
                <tr>
                    <td>(${piece.row})</td>
                    <td>${piece.quantity}</td>
                    <td>${piece.base} mm</td>
                    <td>${piece.height} mm</td>
                    <td>${piece.grain}</td>
                    <td>
                        ${visualization}
                    </td>
                    <td>${piece.comments ?? ''}</td>
                </tr>
            `
            this.nodes.requestList.append(rowHtml)
        })
    }

    /**
     *
     * @param {Optimization} optimization
     */
    renderOptimizationResults(optimization) {
        this.nodes.resultList.empty();

        Object.entries(optimization.render).forEach(([panelId, svg]) => {
            let panel = jQuery(`<div id="panel-${panelId}" class="panel"></div>`);

            const svgContainer = jQuery(`
                <div class="svg-panel" data-panel-id="${panelId}">                    
                    <h3>Panel ${panelId}</h3>
                    ${svg}
                </div>
            `);

            const panelContent = jQuery(`<div class="panel-content" id="panel-content-${panelId}"></div>`);

            panelContent.append(svgContainer)
            panel.append(panelContent);

            this.nodes.resultList.append(panel);
        });
    }

    /**
     *
     * @param {ResultOrderViewModel} model
     */
    renderPanelDetails(model) {
        this.panelDetailRenderer.render(model)
    }

    /**
     * Returns a jQuery-compatible class string for edge visualization
     * @param {Piece} piece - The piece object
     * @returns {string} Class string for the edge visualization (e.g. "edge-box edge-top-grueso edge-right-fino")
     */
    getEdgeVisualizationClasses(piece) {
        let classes = 'edge-box';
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

    #handlePrintButton() {
        if (this._printButton) {
            this._printButton.trigger('click');
        }
    }

    #setupListeners() {
        this.nodes.headerPrintButton.on('click', this.#handlePrintButton.bind(this))
    }
}
