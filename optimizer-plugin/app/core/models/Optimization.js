console.log('OPTIMIZATION')

class Optimization {
    /**
     * @constructor
     * @param {number} id
     * @param {number} orderId
     * @param {UnUsed[]} unUsed
     * @param {Used[]} used
     * @param {{ [panelId: string]: string }} render
     * @param {Cut[]} cuts
     * @param {Panel[]} panels
     */
    constructor (id, orderId, unUsed, used, render, cuts, panels) {
        this.id = id;
        this.orderId = orderId;
        this.unUsed = unUsed;
        this.used = used;
        this.render = render;
        this.cuts = cuts;
        this.panels = panels;
    }

    /** @returns {number} */
    getPanelCount() {
        return this.panels?.length || 0;
    }

    /** @returns {number} */
    getTotalNarrowEdgeBandingLength() {
        if (!this.panels) return 0;
        return this.panels.reduce(
            (sum, panel) => sum + (panel.narrowEdgeBandingLength || 0),
            0
        );
    }

    /** @returns {number} */
    getTotalBroadEdgeBandingLength() {
        if (!this.panels) return 0;
        return this.panels.reduce(
            (sum, panel) => sum + (panel.broadEdgeBandingLength || 0),
            0
        );
    }


    /**
     * @param {Object} data
     * @param {number} data.id
     * @param {number} data.orderId
     * @param {Object[]} data.unUsed
     * @param {Object[]} data.used
     * @param {{ [panelId: string]: string }} data.render
     * @param {Object[]} cuts
     * @returns {Optimization}
     */
    static map(data, cuts) {
        var renderCopy = {};
        if (data.render) {
            for (var key in data.render) {
                if (data.render.hasOwnProperty(key)) {
                    renderCopy[key] = data.render[key];
                }
            }
        }

        return new Optimization(
            data.id,
            data.orderId,
            UnUsed.mapList(data.unUsed),
            Used.mapList(data.used),
            renderCopy,
            Cut.mapList(cuts),
            Panel.mapList(data.panels)
        );
    };
}