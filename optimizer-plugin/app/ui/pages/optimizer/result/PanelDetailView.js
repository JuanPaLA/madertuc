console.log('PanelDetailView')

class PanelDetailView {

    /**
     *
     * @param {ResultOrderViewModel} model
     */
    render(model) {
        Object.entries(model.optimization.render).forEach(([panelId, svg]) => {
            this.#renderPanelTable(panelId);
            let usedPanels = model.optimization.used.filter(it => parseInt(it.panelId) === parseInt(panelId));

            if (usedPanels.length === 0) {
                jQuery(`#panel-content-${panelId}`).hide()
                return
            }

            let usedPiecesIds = usedPanels.map(it => it.itemId);

            let panelCuts = model.optimization.cuts.filter(it => usedPiecesIds.includes(it.id))
            let panelUsedRowIds = panelCuts.map(it => it.rowId)
            let panelUsedRows = model.order.rows.filter(it => panelUsedRowIds.includes(it.row))

            let rowMap = {};
            usedPiecesIds.forEach(id => {
                let cutItem = model.optimization.cuts.find(it => it.id === id)
                if (!cutItem) return;
                let rowId = cutItem.rowId;
                rowMap[rowId] = (rowMap[rowId] || 0) + 1;
            });

            this.#renderPanelTableDetails(panelId, rowMap, panelCuts, panelUsedRows, model.hoveredRowId);

            const panel = model.optimization.panels.find(p => p.panelId === panelId);

            this.#renderPanelStats(panel);

            let unusedForPanel = model.optimization.unUsed.filter(
                it => String(it.panelId) === String(panelId)
            );

            this.#renderPanelUnusedDetails(panelId, unusedForPanel, model.hoveredUnUsedKey);

        })
    }

    /**
     * @param {Panel} panel
     */
    #renderPanelStats(panel) {
        let panelStatsDetails = jQuery(`
                    <div style="margin-top: 20px; font-family: sans-serif; font-size: 14px;">
                        <p><strong>Estadísticas del panel:</strong></p>
                        <ul style="list-style: none; padding-left: 0;">
                            <li><strong>Piezas:</strong> ${panel.usedCuts}</li>
                            <li><strong>Superficie usada:</strong> ${panel.usedSurface.toFixed(2)}%</li>
                            <li><strong>Superficie descarte:</strong> ${panel.unUsedSurface.toFixed(2)}%</li>
                        </ul>
                    </div>
                `);
        jQuery(`#panel-data-${panel.panelId}`).append(panelStatsDetails);
    }

    /**
     *
     * @param {number|string} panelId
     * @param {Map} rowMap
     * @param {Cut[]} panelCuts
     * @param {Piece[]} panelUsedRows
     * @param {number|null} hoveredRowId
     */
    #renderPanelTableDetails(panelId, rowMap, panelCuts, panelUsedRows, hoveredRowId) {
        const tableBodyDetails = jQuery(`#panel-details-${panelId}`).find('tbody');
        for (const rowId in rowMap) {
            const rowCount = rowMap[rowId]
            let aRowCut = panelCuts.find(it => it.rowId === parseInt(rowId))
            let rowPiece = panelUsedRows.find(it => it.row === parseInt(rowId))

            let edgeClasses = this.#getEdgeVisualizationClasses(rowPiece);
            let visualization = `<div class="${edgeClasses}" ></div>`;

            let highlightedClass = parseInt(rowId) === hoveredRowId ? 'highlighted' : ''

            tableBodyDetails.append(`
                <tr class="${highlightedClass}">                              
                    <td>${visualization}</td>
                    <td>(${rowId})</td>
                    <td>${rowCount}</td>
                    <td>${aRowCut.height.toFixed(2)}</td>
                    <td>${aRowCut.width.toFixed(2)}</td>
                    <td>${rowPiece.comments || ''}</td>
                </tr>
            `)


        }
    }

    #renderPanelTable(panelId) {
        const panelTableDetails = jQuery(`
                <div id="panel-data-${panelId}">
                    <table id="panel-details-${panelId}" class="used-table" border="1" style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px;">
                        <thead>
                        <tr>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="">T</th>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="">Ref.</th>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="">Cant.</th>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="">Largo</th>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="">Ancho</th>
                            <th style="border-bottom: 1px solid #ccc; padding: 4px;" colSpan="2">Detalle</th>
                        </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            `)
        const container = jQuery(`<div class="used-list"><h3 style="text-align: center; margin-bottom: 40px;">Piezas ubicadas</h3></div>`);
        container.append(panelTableDetails);
        jQuery(`#panel-content-${panelId}`).append(container);
    }

    /**
     *
     * @param panelId
     * @param {UnUsed[]} unusedList
     * @param unUsedKey
     */
    #renderPanelUnusedDetails(panelId, unusedList, unUsedKey) {
        if (!unusedList.length) return;

        const container = jQuery(`
            <div class="unused-simple-list" style="margin-top: 24px;">
                <strong>Lista sobrantes</strong>
                <div style="margin-top: 8px;"></div>
            </div>
        `);

        unusedList.forEach((unused, i) => {
            const code = `(s${i+1})`;

            const cantidad = 1;
            const base = unused.width;
            const altura = unused.height;

            let highlighted = unused.key === unUsedKey ? 'highlighted' : ''

            const line = jQuery(`<div class="${highlighted}">${code} ${cantidad} de ${base} x ${altura}</div>`);
            container.append(line);
        });

        // Inserta al final del bloque de piezas ubicadas
        jQuery(`#panel-content-${panelId} .used-list`).append(container);
    }



    /**
     * Returns a jQuery-compatible class string for edge visualization
     * @param {Piece} piece - The piece object
     * @returns {string} Class string for the edge visualization (e.g. "edge-box edge-top-grueso edge-right-fino")
     */
    #getEdgeVisualizationClasses(piece) {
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
}
