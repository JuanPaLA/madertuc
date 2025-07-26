console.log('Piece model')
const BoardType = {
    AGLOMERADO_M_BLANCO_SOFT: 'AGLOMERADO M BLANCO SOFT ST14 18MM 1830X2600',
    MDF_BASICO_GRIS_PERLA: 'MDF BASICO 183X260 18MM GRIS PERLA U763 ST9 PG03',
    MDF_BASICO_GRIS_SOMBRA: 'MDF BASICO 183X260 18MM GRIS SOMBRA U963 ST9 PG03',
    MDF_BASICO_ROBLE_BARDOLINO_GRIS: 'MDF BASICO 183X260 18MM ROBLE BARDOLINO GRIS H1146 PG06',
    MDF_BASICO_ROBLE_DENVER_GRAFITO: 'MDF BASICO 183X260 18MM ROBLE DENVER GRAFITO H1387 PG06',
    MDF_BASICO_ROBLE_DENVER_MARR_TRUFA: 'MDF BASICO 183X260 18MM ROBLE DENVER MARR TRUFA PG06',
    MDF_BASICO_ROBLE_NEBRASKA_NAT: 'MDF BASICO 183X260 18MM ROBLE NEBRASKA NAT H3331 PG06',
    MDF_BASICO_TEXTIL_BEIGE: 'MDF BASICO 183X260 18MM TEXTIL BEIGE F416 PG06',
    MDF_MEL_BLANCO: 'MDF MEL BLANCO W954 ST14 18MM 1830X2600',
    MDF_PREMIUM_LINO_ANTRACITA: 'MDF PREMIUM 183X260 18MM LINO ANTRACITA F433 PG08',
    MDF_PREMIUM_ROBLE_KAISERBERG: 'MDF PREMIUM 183X260 18MM ROBLE KAISERBERG H3349 PG09',
    MDF_PREMIUM_ROBLE_WHITE_BEIGE_ARENA: 'MDF PREMIUM 183X260 18MM ROBLE WHITE BEIGE ARENA PG08',
    MDF_BASICO_TEXTIL_GRIS: 'MDF BASICO 183X260 18MM F417 ST10 TEXTIL GRIS PG06',
    MDF_BASICO_GRIS_CUBANITA: 'MDF BASICO 183X260 18MM U767 ST9 GRIS CUBANITA PG03',
    MDF_BASICO_GRIS_ARCILLA: 'MDF BASICO 183X260 18MM U727 ST9 GRIS ARCILLA PG03',
    MDF_MEDIO_HICKORY_NATURAL: 'MDF MEDIO 183X260 18MM HICKORY NATURAL 1/2 H3730 PG07',
    MDF_BASICO_GRIS_MACADAN: 'MDF BASICO 183X260 18MM GRIS MACADAN U732 ST9 PG03',
    MDF_BASICO_ROBLE_KENDAL_NATURAL: 'MDF BASICO 183X260 18MM ROBLE KENDAL NATURAL PG03',

    fromString(value) {
        const entries = Object.entries(BoardType).filter(([key]) => key !== 'fromString');
        for (const [_, v] of entries) {
            if (v.toUpperCase() === value.toUpperCase()) {
                return v;
            }
        }
        throw new Error('Board type not found: ' + value);
    }
}

const Edge = {
    TOP: 'top',
    BOTTOM: 'bottom',
    LEFT: 'left',
    RIGHT: 'right',

    fromString(value) {
        switch (value.toLowerCase()) {
            case 'top':
                return Edge.TOP
            case 'bottom':
                return Edge.BOTTOM
            case 'left':
                return Edge.LEFT
            case 'right':
                return Edge.RIGHT
            default:
                return new Error('Edge value not valid: ' + value)
        }
    }
}

const NarrowEdgeBanding = {
    PVC_BLANCO_SOFT_ST14: 'CANTO PVC BLANCO SOFT ST14 22X0.40 (ML)',
    ABS_GRIS_PERLA_U763: 'CANTO ABS BASICO GRIS PERLA 0.4X23MM U763',
    ABS_GRIS_SOMBRA_U963: 'CANTO ABS BASICO 0.4X23MM GRIS SOMBRA U963',
    ABS_ROBLE_BARDOLINO_GRIS_H1146: 'CANTO ABS BASICO ROBLE BARDOLINO GRIS 0.4X23MM H1146',
    ABS_ROBLE_DENVER_GRAFITO_H1387: 'CANTO ABS BASICO ROBLE DENVER GRAFITO 0,4X23MM H1387 PG02 X ML',
    ABS_ROBLE_DENVER_MARRON_TRUFA_H1399: 'CANTO ABS BASICO ROBLE DENVER MARRON TRUFA 0.4X23MM H1399',
    ABS_ROBLE_NEBRASKA_GRIS_H3332: 'CANTO ABS BASICO ROBLE NEBRASKA GRIS 0.4X23MM H3332',
    ABS_TEXTIL_BEIGE_F416: 'CANTO ABS BASICO TEXTIL BEIGE 0.4X23MM F416',
    ABS_LINO_ANTRACITA_F433: 'CANTO ABS PREMIUM LINO ANTRACITA 0.4X23MM F433',
    ABS_ROBLE_KAISERBERG_H3349: 'CANTO ABS PREMIUM ROBLE KAISERBERG 0.4X23MM H3349',
    ABS_ROBLE_WHITE_BEIGE_H1312: 'CANTO ABS PREMIUM ROBLE W BEIGE ARENA 0.4X23M H1312',
    ABS_TEXTIL_GRIS_F417: 'CANTO ABS BASICO TEXTIL GRIS 0,4X23MM F417 PG06 X ML',
    ABS_GRIS_CUBANITA_U767: 'CANTO ABS BASICO 0.4X23MM U767 ST9 GRIS CUBANITA PG03',
    ABS_GRIS_ARCILLA_U727: 'CANTO ABS BASICO 0.4X23MM U727 ST9 GRIS ARCILLA PG03',

    fromString(value) {
        const normalized = value.toUpperCase();
        const entries = Object.entries(NarrowEdgeBanding).filter(([key]) => key !== 'fromString');

        for (const [_, v] of entries) {
            if (v.toUpperCase() === normalized) {
                return v;
            }
        }

        return null;
    }
};

const BroadEdgeBanding = {
    PVC_BLANCO_SOFT_ST14: 'CANTO PVC BLANCO SOFT ST14 22X2 X ML',
    ABS_GRIS_PERLA_U763: 'CANTO ABS BASICO GRIS PERLA 2X23MM U763',
    ABS_ROBLE_DENVER_GRAFITO_H1387: 'CANTO ABS BASICO ROBLE DENVER GRAFITO 2X23MM H1387 PG02 X ML',
    ABS_TEXTIL_BEIGE_F416: 'CANTO ABS BASICO TEXTIL BEIGE 2X23MM F416',
    MEL_BLANCO_PREE_22MM: 'CANTO MEL BLANCO PREE 22MM X ML',
    ABS_LINO_ANTRACITA_F433: 'CANTO ABS PREMIUM LINO ANTRACITA 2X23MM F433',
    ABS_ROBLE_WHITE_BEIGE_ARENA_H1312: 'CANTO ABS PREMIUM ROBLE W BEIGE ARENA 2X23MM H1312',
    ABS_TEXTIL_GRIS_F417: 'CANTO ABS 23 X 2 BASICO  F417 ST10 F417 TEXTIL GRIS PG06 X ML',
    ABS_GRIS_CUBANITA_U767: 'CANTO ABS 23 X 2 BASICO U767 ST9 GRIS CUBANITA PG03 X ML',
    ABS_GRIS_ARCILLA_U727: 'CANTO ABS 23 X 2 BASICO U727 ST9 GRIS ARCILLA PG03 X ML',

    fromString(value) {
        const normalized = value.toUpperCase();
        const entries = Object.entries(BroadEdgeBanding).filter(([key]) => key !== 'fromString');

        for (const [_, v] of entries) {
            if (v.toUpperCase() === normalized) {
                return v;
            }
        }

        return null;
    }
};


const EdgeBanding = {
    GRUESO: 'grueso',
    FINO: 'fino',

    fromString(value) {
        switch (value.toLowerCase()) {
            case '2':
            case 'grueso':
                return EdgeBanding.GRUESO
            case '1':
            case 'fino':
                return EdgeBanding.FINO
            default:
                return null;
        }
    }
}

const Grain = {
    FIJA: 'fija',
    LIBRE: 'libre',

    fromString(value) {
        try {
            switch (value.toLowerCase()) {
                case 'fija':
                    return Grain.FIJA
                case 'libre':
                    return Grain.LIBRE
                default:
                    return Grain.LIBRE
            }
        } catch (e) {
            return Grain.LIBRE
        }

    }
}

class Piece {
    /**
     * @param {number} row - The row index (1-based)
     */
    constructor(row) {
        this.row = row
        this.quantity = 15
        this.base = 250
        this.height = 700
        this.grain = Grain.LIBRE
        this.id = null

        this.edgeBandings = {
            top: '',// EdgeBanding.GRUESO,
            bottom: '',// EdgeBanding.FINO,
            left: '', // EdgeBanding.GRUESO,//,EdgeBanding.GRUESO,
            right: '', //EdgeBanding.FINO
        };

        this.comments = '';
    }

    isValid() {
        if (this.quantity === null) return true
        if ( this.base === null || this.height === null ) return true

        return this.hasValidDimensions()
    }

    hasValidDimensions() {
    if (this.base == null || this.height == null) return false;

    const rules = [
        { side: 'left',    hasBanding: this.edgeBandings.left && this.edgeBandings.left !== '', dimension: this.height },
        { side: 'right',   hasBanding: this.edgeBandings.right && this.edgeBandings.right !== '', dimension: this.height },
        { side: 'top',     hasBanding: this.edgeBandings.top && this.edgeBandings.top !== '', dimension: this.base },
        { side: 'bottom',  hasBanding: this.edgeBandings.bottom && this.edgeBandings.bottom !== '', dimension: this.base },
    ];

    for (const rule of rules) {
        const min = rule.hasBanding ? 70 : 40;
        if (rule.dimension < min) {
            return false;
        }
    }
    return true;
}



    setQuantity(value) {
        if (value < 0) throw new Error('Height must be 1 or greater')
        this.quantity = parseInt(value) || 0;
    }

    setBase(value) {
        /*if (value < 80) throw new Error('Height must be 100 or greater')*/
        this.base = parseInt(value) || 0;
    }

    setHeight(value) {
        /*if (value < 80) throw new Error('Height must be 100 or greater')*/
        this.height = parseInt(value) || 0;
    }

    /**
     * @param {'fija'|'libre'} value
     */
    setGrain(value) {
        this.grain = Grain.fromString(value)
    }

    /**
     * @param {'top'|'bottom'|'left'|'right'} side
     * @param {'fino'|'grueso'|'sin'} value
     */
    setEdgeBanding(side, value) {
        if (['top', 'bottom', 'left', 'right'].includes(side)) {
            this.edgeBandings[side] = value;
        }
    }

    /**
     * @param {string} text
     */
    setComments(text) {
        this.comments = text || '';
    }

    toJSON() {
        return {
            row: this.row,
            quantity: this.quantity,
            base: this.base,
            height: this.height,
            grain: this.grain,
            edge_bandings: this.edgeBandings,
            comments: this.comments
        };
    }

    /**
     * Maps a plain object representing a batch into a Piece instance.
     *
     * @param {{
     *   id: number,
     *   quantity: number,
     *   base: number,
     *   height: number,
     *   grain: string,
     *   borders: { top?: string|null, bottom?: string|null, left?: string|null, right?: string|null },
     *   comments: string
     * }} batch
     * @returns {Piece}
     */
    static map(batch) {
        const piece = new Piece(batch.rowId)

        piece.setQuantity(batch.quantity)
        piece.setBase(batch.base)
        piece.setHeight(batch.height)
        piece.setGrain(batch.grain)

        if (batch.borders) {
            Object.values(batch.borders).forEach((border, index) => {
                piece.setEdgeBanding(border.edge, border.edgeBanding)
            })
        }

        piece.setComments(batch.comments)

        return piece
    }

    /**
     * Maps an array of plain batch objects into an array of Piece instances.
     *
     * @param {Array<{
     *   id: number,
     *   quantity: number,
     *   base: number,
     *   height: number,
     *   grain: string,
     *   edge_bandings: { top?: string|null, bottom?: string|null, left?: string|null, right?: string|null },
     *   comments: string
     * }>} batches
     * @returns {Piece[]}
     */
    static mapList(batches) {
        return batches.map(Piece.map)
    }
}