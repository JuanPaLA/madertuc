console.log('PANEL');

class Panel {
    /**
     * @constructor
     * @param {string} panelId
     * @param {number} cuts - total number of cuts (used + unused)
     * @param {number} unUsedCuts - count of unused cuts
     * @param {number} usedCuts - count of used cuts
     * @param {number} unUsedSurface - percentage of unused surface
     * @param {number} usedSurface - percentage of used surface
     */
    constructor(panelId, cuts, unUsedCuts, usedCuts, unUsedSurface, usedSurface) {
        this.panelId = panelId;
        this.cuts = cuts;
        this.unUsedCuts = unUsedCuts;
        this.usedCuts = usedCuts;
        this.unUsedSurface = unUsedSurface;
        this.usedSurface = usedSurface;
    }

    /**
     * @param {Object} data
     * @param {string} data.panelId
     * @param {number} data.cuts
     * @param {number} data.unUsedCuts
     * @param {number} data.usedCuts
     * @param {number} data.unUsedSurface
     * @param {number} data.usedSurface
     * @returns {Panel}
     */
    static map(data) {
        return new Panel(
            data.panelId,
            data.cuts,
            data.unUsedCuts,
            data.usedCuts,
            data.unUsedSurface,
            data.usedSurface
        );
    }

    /**
     * @param {Object[]} list
     * @returns {Panel[]}
     */
    static mapList(list) {
        return (list || []).map(Panel.map);
    }
}
