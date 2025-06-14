console.log('Pagination')

class Pagination {
    /**
     * @param {number} limit
     * @param {number} offset
     */
    constructor(limit, offset) {
        if (limit <= 0) {
            throw new Error("Limit must be a positive number.")
        }
        if (offset < 0) {
            throw new Error("Offset cannot be negative.")
        }
        this.limit = limit
        this.offset = offset
    }

    /**
     * @return {Pagination}
     */
    next() {
        return new Pagination(this.limit, this.offset + this.limit)
    }

    /**
     * @return {Pagination}
     */
    goBack() {
        if (this.offset <= 0) {
            throw new Error("Cannot go back beyond the beginning.")
        }
        let newOffset = this.offset - this.limit
        if (newOffset < 0) {
            newOffset = 0
        }
        return new Pagination(this.limit, newOffset)
    }
}
