console.log('CUT');

class Cut {
    /**
     * @constructor
     * @param {number} id
     * @param {number} width
     * @param {number} height
     * @param {boolean} canRotate
     * @param {Object[]} borders
     */
    constructor(id, width, height, canRotate, borders) {
        this.id = id;
        this.width = width;
        this.height = height;
        this.canRotate = canRotate;
        this.borders = borders;
    }


    /**
     * @param {Object} data
     * @param {string} data.id
     * @param {number} data.width
     * @param {number} data.height
     * @param {boolean} data.can_rotate
     * @param {Object[]} data.borders
     * @returns {Cut}
     */
    static map = function(data) {
        return new Cut(
            data.rowId,
            data.width,
            data.height,
            data.can_rotate,
            data.borders
        );
    };

    /**
     * @param {Object[]} list
     * @returns {Cut[]}
     */
    static mapList = function(list) {
        var result = [];
        if (!list) return result;
        for (var i = 0; i < list.length; i++) {
            result.push(Cut.map(list[i]));
        }
        return result;
    };
}
