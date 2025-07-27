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
            editOrderButton: jQuery('#edit-order-button'),
            boardCount : jQuery("#board-count"),
            narrowBandingLength : jQuery("#narrow-banding-length"),
            broadBandingLength : jQuery("#broad-banding-length"),
        }

        this.pdfRenderer = new PDFRendererView()
        this.panelDetailRenderer = new PanelDetailView()

        this.#setupListeners()
    }

    /**
     * @param {ResultOrderViewModel} model
     */
    update(model) {
        this.renderProjectDetails(model.order, model.getPanelCount(), model.getTotalNarrowBandingLengthMt(), model.getTotalBroadBandingLengthMt())
        this.renderRequestedPieces(model.order.rows)
        this.renderOptimizationResults(model.optimization)
        this.renderPanelDetails(model)
        this.setLoader(model.isLoading)
        this.renderPrintButton(model)
        this.#renderDownloadOrderExcelInstruction(model.order)
        this.#renderEditOrderButton(model.order)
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
     * @param {Order} order
     */
    #renderEditOrderButton(order) {
        this.nodes.editOrderButton.attr(
            'href',
            `${PUBLIC_URL}/optimizer/edit/?order_id=${encodeURIComponent(order.id)}`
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
     * @param {number} boardCount
     * @param {number} narrowLength
     * @param {number} broadLength
     */
    renderProjectDetails(order, boardCount, narrowLength, broadLength) {
        /*Metadata Detaisl*/
        this.nodes.projectName.text(order.projectName)
        this.nodes.customerName.text(order.customerName)
        this.nodes.customerNID.text(order.customerNID)
        this.nodes.customerEmail.text(order.customerEmail)
        this.nodes.createdAt.text(order.createdAt)
        this.nodes.updatedAt.text(order.updatedAt)
        /*Config details*/
        this.nodes.boardType.text(order.config.boardType)
        this.nodes.narrowBanding.text(order.config.narrowBanding)
        this.nodes.broadBanding.text(order.config.broadBanding)
        /*Supply details*/
        this.nodes.boardCount.text(`${boardCount}`)
        this.nodes.narrowBandingLength.text(narrowLength)
        this.nodes.broadBandingLength.text(broadLength)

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
                <div class="svg-panel" data-panel-id="${panelId}" style="max-width: 60%;">                    
                    <h3>Panel ${panelId}</h3>
                    <div style="transform: scale(0.80); transform-origin: top left; display: inline-block;">
                    ${svg}
                    </div>
                </div>
            `);

            const panelContent = jQuery(`<div class="panel-content" id="panel-content-${panelId}"></div>`);

            panelContent.append(svgContainer)
            panel.append(panelContent);

            this.nodes.resultList.append(panel);

            const panelSvgSelector = `#panel-${panelId} svg`;

            jQuery(panelSvgSelector).on('mouseleave', () => {
                this.presenter.setHoveredRowId(null);
            });

            this.#setupSVGHoverListenersForPanel(panelId);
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

    /**
     * Sets up hover listeners for used rectangles in the SVG
     */
    #setupSVGHoverListeners() {
        let presenter = this.presenter
        this.nodes.resultList.on('click', '.used', function(event) {
            console.log(event)
        })
        this.nodes.resultList.on('mouseenter', '.used', function(event) {
            const usedId = jQuery(this).attr('data-row-id');
            presenter.setHoveredRowId(parseInt(usedId));
        });

        this.nodes.resultList.on('mouseleave', '.used', function(event) {
            presenter.setHoveredRowId(null);
        });

        this.nodes.resultList.on('mouseenter', '.unused', function(event) {
            const unUsedKey = jQuery(this).attr('data-unused-key');
            presenter.setHoveredUnUsedKey(unUsedKey)
        });

        this.nodes.resultList.on('mouseleave', '.used', function(event) {
            presenter.setHoveredUnUsedKey(null)
        });
    }

    /**
     * Sets up hover listeners for used rectangles in a specific SVG
     * Call this after renderOptimizationResults()
     */
    #setupSVGHoverListenersForPanel(panelId) {
        const usedSelector = `#panel-${panelId} .used`;
        const unUsedSelector = `#panel-${panelId} .unused`;
        let presenter = this.presenter

        jQuery(usedSelector).on('mouseenter', function(event) {
            const usedId = jQuery(this).attr('data-row-id');
            presenter.setHoveredRowId(parseInt(usedId));
        });

        jQuery(usedSelector).on('mouseleave', function(event) {
            presenter.setHoveredRowId(null);
        });

        jQuery(unUsedSelector).on('mouseenter', function(event) {
            const unUsedKey = jQuery(this).attr('data-unused-key');
            presenter.setHoveredUnUsedKey(unUsedKey)
        });

        jQuery(unUsedSelector).on('mouseleave', function(event) {
            presenter.setHoveredUnUsedKey(null)
        });
    }

    #setupListeners() {
        this.nodes.headerPrintButton.on('click', this.#handlePrintButton.bind(this))
        this.#setupSVGHoverListeners();
    }
}
