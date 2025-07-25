console.log('UNUSED')
class UnUsed {
    /**
     * @constructor
     * @param {number} height
     * @param {number} width
     * @param {string} panelId
     * @param {number} x
     * @param {number} y
     */
    constructor(height, width, panelId, x, y) {
        this.height = height;
        this.width = width;
        this.panelId = panelId;
        this.x = x;
        this.y = y;
        this.key = `${panelId}_${x}_${y}`
    }

    /**
     * @param {Object} data
     * @param {number} data.height
     * @param {number} data.width
     * @param {string} data.panelId
     * @param {number} data.x
     * @param {number} data.y
     * @returns {UnUsed}
     */
    static map(data) {
        return new UnUsed(data.height, data.width, data.panelId, data.x, data.y);
    }

    /**
     * @param {Object[]} list
     * @returns {UnUsed[]}
     */
    static mapList(list) {
        return (list || []).map(UnUsed.map);
    }
}
