<?php

namespace OPTIMIZER\Api\core\orders\domain;

use OPTIMIZER\Api\core\orders\domain\dtos\RowDto;

class Row {
    public readonly int $id;
    public readonly int $rowId;
    public readonly int $orderId;
    public readonly int $base;
    public readonly int $height;
    public readonly int $quantity;
    /*** @var Border[] */
    public readonly array $borders;
    public readonly Grain $grain;
    public readonly string $comments;

    private function __construct(
        int $id,
        int $rowId,
        int $orderId,
        int $base,
        int $height,
        int $quantity,
        array $borders,
        Grain $grain,
        string $comments
    ) {
        $this->id = $id;
        $this->rowId = $rowId;
        $this->orderId = $orderId;
        $this->base = $base;
        $this->height = $height;
        $this->quantity = $quantity;
        $this->borders = $borders;
        $this->grain = $grain;
        $this->comments = $comments;
    }

    public static function create(
        int $id,
        int $rowId,
        int $orderId,
        int $base,
        int $height,
        int $quantity,
        array $borders,
        Grain $grain,
        string $comments
    ): self {
        return new self($id, $rowId, $orderId, $base, $height, $quantity, $borders, $grain, $comments);
    }

    public static function fromDto(RowDto $rowDto, int $orderId, int $id): ?self {
        $grain = Grain::fromString($rowDto->grain);

        $borders = [];
        foreach ($rowDto->edgeBandings as $key => $value) {
            $edge = Edge::fromString($key);
            if (!$edge) continue;

            $borders[] = new Border($edge, EdgeBanding::fromString($value));
        }

        return self::create(
            id: $id,
            rowId: $rowDto->row,
            orderId: $orderId,
            base: $rowDto->base ?? 0,
            height: $rowDto->height ?? 0,
            quantity: $rowDto->quantity,
            borders: $borders,
            grain: $grain,
            comments: $rowDto->comments
        );
    }

    public function canRotate(): bool {
        return $this->grain == Grain::FREE;
    }
}
