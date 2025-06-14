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
        }

        this.#setupListeners()
    }

    /**
     * @param {ResultOrderViewModel} model
     */
    update(model) {
        this.renderProjectDetails(model.order)
        this.renderRequestedPieces(model.order.rows)
        this.renderOptimizationResults(model.optimization)
        this.renderOptimizationCuts(model.optimization, model.order.rows)
        this.setLoader(model.isLoading)
        this.renderDownloadButton(model)
    }

    /**
     * @param {ResultOrderViewModel} model
     */
    /**
     * @param {ResultOrderViewModel} model
     */
    renderDownloadButton(model) {
        const $button = jQuery('<button>')
            .text('Download PDF')
            .on('click', () => {
                // Create the HTML content for printing
                let printContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Optimization Results</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            margin: 0; 
                            padding: 0; 
                            background: white; 
                        }
                        .page { 
                            width: 100%;
                            min-height: 100vh;
                            padding: 20mm;
                            box-sizing: border-box;
                            page-break-after: always;
                            display: flex;
                            flex-direction: column;
                        }
                        .page:last-child {
                            page-break-after: auto;
                        }
                        .svg-panel { 
                            flex: 1;
                            display: flex;
                            flex-direction: column;
                        }
                        .svg-panel h3 { 
                            margin: 0 0 15px 0; 
                            font-size: 18px; 
                            text-align: center; 
                        }
                        .svg-panel svg {
                            max-width: 100%;
                            height: auto;
                        }
                        @media print {
                            body { margin: 0; padding: 0; }
                            .page { padding: 10mm; }
                        }
                    </style>
                </head>
                <body>
            `;

                Object.entries(model.optimization.render).forEach(([panelId, svgContent]) => {
                    printContent += `
                    <div class="page">
                        <div class="svg-panel">
                            <h3>Panel ${panelId}</h3>
                            ${svgContent}
                        </div>
                    </div>
                `;
                });

                printContent += `
                </body>
                </html>
            `;

                // Open new window and print
                const printWindow = window.open('', '_blank');
                printWindow.document.write(printContent);
                printWindow.document.close();

                // Wait for content to load, then print
                printWindow.onload = () => {
                    printWindow.print();
                    printWindow.close();
                };
            });

        this.nodes.resultList.append($button);
    }


    /**
     *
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
     * @param {Optimization} optimization
     * @param {Piece[]} pieces
     */
    renderOptimizationCuts(optimization, pieces) {
        Object.entries(optimization.render).forEach(([panelId, svg]) => {
            let usedPanels = optimization.used.filter(it => parseInt(it.panelId) === parseInt(panelId));
            let usedPiecesIds = usedPanels.map(it => it.itemId);

            const countMap = {};
            for (const num of usedPiecesIds) {
                countMap[num] = (countMap[num] || 0) + 1;
            }

            const table = jQuery(`
            <table class="used-table" border="1" 
                style="width: 100%; 
                border-collapse: collapse; 
                font-family: sans-serif; 
                font-size: 14px;                
                "                
        >
                <thead>
                    <tr>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="">T</th>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="">Ref.</th>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="">Cant.</th>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="">Base</th>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="">Altura</th>
                        <th style="border-bottom: 1px solid #ccc; padding: 4px;" colspan="2">Detalle</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        `);

            const tbody = table.find('tbody');

            for (const key in countMap) {

                if (countMap.hasOwnProperty(key)) {
                    let piece = pieces.find(it => it.row === parseInt(key))
                    if (!piece) continue;

                    let edgeClasses = this.getEdgeVisualizationClasses(piece);
                    let visualization = `<div class="${edgeClasses}" ></div>`;

                    tbody.append(`
                    <tr>
                        <td>${visualization}</td>
                        <td>(${key})</td>
                        <td>${countMap[key]}</td>
                        <td>${piece.base}</td>
                        <td>${piece.height}</td>
                        <td>${piece.comments || ''}</td>
                    </tr>
                `);
                }
            }

            const container = jQuery(`<div class="used-list"><h3 style="text-align: center; margin-bottom: 40px;">Piezas ubicadas</h3></div>`);
            container.append(table);

            // Add panel stats
            const panelStats = optimization.panels.find(p => p.panelId === panelId);
            if (panelStats) {
                const statsDiv = jQuery(`
                    <div style="margin-top: 20px; font-family: sans-serif; font-size: 14px;">
                        <p><strong>Estadísticas del panel:</strong></p>
                        <ul style="list-style: none; padding-left: 0;">
                            <li><strong>Cortes:</strong> ${panelStats.cuts}</li>
                            <li><strong>% Usado:</strong> ${panelStats.usedSurface.toFixed(2)}%</li>
                            <li><strong>% No usado:</strong> ${panelStats.unUsedSurface.toFixed(2)}%</li>
                        </ul>
                    </div>
                `);
                container.append(statsDiv);
            }

            jQuery(`#panel-content-${panelId}`).append(container);
        });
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



    #setupListeners() {

    }
}
