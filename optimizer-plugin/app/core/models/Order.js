console.log('ORDER')

class BoardConfig {
    /**
     * @param {string} boardType
     * @param {string|null} narrowBanding
     * @param {string|null} broadBanding
     */
    constructor(boardType, narrowBanding, broadBanding) {
        this.boardType = boardType
        this.narrowBanding = this.processBanding(narrowBanding)
        this.broadBanding = this.processBanding(broadBanding)
    }

    processBanding(banding) {
        if (!banding) return "sin"
        if (banding.length === 0) return "sin"
        return banding
    }
}

class Order {
    /**
     * @param {number} id
     * @param {string} projectName
     * @param {string} customerName
     * @param {string} customerNID
     * @param {string} customerEmail
     * @param {Date} createdAt - ISO date string
     * @param {Date} updatedAt - ISO date string
     * @param {Piece[]} rows
     * @param {BoardConfig} config
     */
    constructor(id, projectName, customerName, customerNID, customerEmail, createdAt, updatedAt, rows = [], config) {
        this.id = id
        this.projectName = projectName
        this.customerName = customerName
        this.customerNID = customerNID
        this.customerEmail = customerEmail
        this.createdAt = createdAt
        this.updatedAt = updatedAt
        this.rows = rows
        this.config = config
    }

    /**
     * Maps a plain object into an Order instance.
     *
     * @param {{
     *   id: number,
     *   projectName: string,
     *   customerName: string,
     *   customerNID: string,
     *   customerEmail: string,
     *   createdAt: string,
     *   updatedAt: string,
     *   rows: Array<{
     *     row: number,
     *     quantity: number,
     *     base: number,
     *     height: number,
     *     grain: string,
     *     edge_bandings: { top?: string|null, bottom?: string|null, left?: string|null, right?: string|null },
     *     comments: string
     *   }>
     * }} data
     * @returns {Order}
     */
    static map(data) {
        const rows = Piece.mapList(data.rows || [])
        return new Order(
            data.id,
            data.projectName,
            data.customerName,
            data.customerNID,
            data.customerEmail,
            new Date(data.createdAt.date),
            new Date(data.updatedAt.date),
            rows ?? [],
            new BoardConfig(data?.config?.boardType,data?.config?.narrowBanding, data?.config?.broadBanding)
        )
    }

    /**
     * Maps an array of plain order objects into Order instances.
     *
     * @param {Array<Object>} list
     * @returns {Order[]}
     */
    static mapList(list) {
        return list.map(Order.map)
    }
}
