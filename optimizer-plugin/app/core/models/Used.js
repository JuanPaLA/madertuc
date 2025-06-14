console.log('USED')

class Used {
    /**
     * @constructor
     * @param {number} itemId
     * @param {string} panelId
     * @param {boolean} rotate
     * @param {number} x
     * @param {number} y
     */
    constructor(itemId, panelId, rotate, x, y) {
        this.itemId = parseInt(itemId)
        this.panelId = panelId;
        this.rotate = rotate;
        this.x = x;
        this.y = y;
    }

    /**
     * @param {Object} data
     * @param {string} data.itemId
     * @param {number} data.panelId
     * @param {boolean} data.rotate
     * @param {number} data.x
     * @param {number} data.y
     * @returns {Used}
     */
    static map = function(data) {
        return new Used(data.itemId,parseInt(data.panelId), data.rotate, data.x, data.y);
    };

    /**
     * @param {Object[]} list
     * @returns {Used[]}
     */
    static mapList = function(list) {
        var result = [];
        if (!list) return result;
        for (var i = 0; i < list.length; i++) {
            result.push(Used.map(list[i]));
        }
        return result;
    };
}

