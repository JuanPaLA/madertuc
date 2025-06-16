console.log('PDFRendererView')

class PDFRendererView {
    constructor() { }

    /**
     *
     * @param {ResultOrderViewModel} model
     */
    render(model) {
        const { optimization, order } = model;
        const pagesLength = Object.keys(optimization.render).length;
        const pages = Object.entries(optimization.render).map(([panelId, svgContent], page) => {
            const header = this.#renderHeader(order, page + 1, pagesLength );
            const svg = this.#renderSinglePanel(panelId, svgContent);

            return `
                <div class="page">
                    ${header}
                    ${svg}
                </div>
            `;
        });

        return `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <title>Optimization Results</title>
                <style>
                    @page { margin: 0; }
                    body { font-family: Arial, sans-serif; background: white; margin: 0; padding: 0; }
                    table { border-collapse: collapse; width: 100%; font-size: 14px; }
                    td, th { border: 1px solid #000; padding: 4px; }
                    .page { width: 100%; min-height: 100vh; box-sizing: border-box; page-break-after: always; }
                    .page:last-child { page-break-after: auto; }
                    .svg-panel { padding: 10mm; }
                    .svg-panel h3 { font-size: 18px; text-align: center; margin-bottom: 15px; }
                    .svg-panel svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
                </style>
            </head>
            <body>
                ${pages.join('\n')}
            </body>
            </html>
        `;
    }

    /**
     *
     * @param {Order} order
     * @param {number} page
     * @param {number} pages
     * @return {string}
     */
    #renderHeader(order, page, pages) {
        const formattedDate = order.createdAt.toLocaleDateString('es-AR');
        const formattedTime = order.createdAt.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        return `
        <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; margin: 0;">
            <tr>
                <td colspan="2" rowspan="2" style="border: 1px solid #000; padding: 4px;">
                    <strong style="font-size: 16px;">Madertuc Sistemas</strong>                    
                    <strong style="font-size: 18px;">${order.projectName}</strong>
                </td>                
               
            </tr>
            <tr>
                <td style="border: 1px solid #000; font-size: 12px;" colspan="2">
                    Fecha: ${formattedDate}<br/>
                    ${order.projectName}
                </td>
            </tr>
            <tr>
                <td style="border: 1px solid #000;" colspan="2">
                    Cliente: ${order.customerName}
                </td>
                <td style="border: 1px solid #000;" colspan="2">
                    Hoja: ${page}/${pages} &nbsp;&nbsp;&nbsp; ${formattedTime}<br/>
                    Nro.: ${order.id}
                </td>
            </tr>
        </table>
    `;
    }

    #renderSinglePanel(panelId, svgContent) {
        return `
            <div class="svg-panel">                
                ${svgContent}
            </div>
        `;
    }

    /**
     *
     * @param {Optimization} optimization
     * @param {Order} order
     */
    #renderPanelDetails(optimization, order) {

    }
}