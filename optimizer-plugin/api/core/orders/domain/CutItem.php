<?php

namespace OPTIMIZER\Api\core\orders\domain;

class CutItem {
    /**
     * @param string $id
     * @param int $rowId
     * @param float $width
     * @param float $height
     * @param bool $can_rotate
     * @param Border[] $borders
     */
    public function __construct(
        public readonly string $id,
        public readonly int $rowId,
        public readonly float    $width,
        public readonly float    $height,
        public readonly bool   $can_rotate,
        public readonly array  $borders,
    )
    { }

    public static function fromRow(Row $row): array {
        $cutItems = [];

        $adjustedWidth = $row->base;
        $adjustedHeight = $row->height;

        foreach ($row->borders as $border) {
            $thickness = match ($border->edgeBanding) {
                EdgeBanding::FINO => 0.4,
                EdgeBanding::GRUESO => 2.0,
                default => 0.0,
            };

            switch ($border->edge) {
                case Edge::LEFT:
                case Edge::RIGHT:
                    $adjustedWidth -= $thickness;
                    break;
                case Edge::TOP:
                case Edge::BOTTOM:
                    $adjustedHeight -= $thickness;
                    break;
            }
        }

        for ($i = 0; $i < $row->quantity; $i++) {
            $cutItems[] = new CutItem(
                id: "{$row->orderId}-{$row->id}-{$i}",
                rowId: $row->rowId,
                width: $adjustedWidth,
                height: $adjustedHeight,
                can_rotate: $row->canRotate(),
                borders: $row->borders
            );
        }

        return $cutItems;
    }

    /**
     * @param Row[] $rows
     * @return CutItem[]
     */
    public static function fromRows(array $rows): array {
        $allCutItems = [];

        foreach ($rows as $row) {
            $allCutItems = array_merge($allCutItems, self::fromRow($row));
        }

        return $allCutItems;
    }

}