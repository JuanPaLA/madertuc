<?php

namespace OPTIMIZER\Api\core\orders\domain;

class Used {
    public function __construct(
        public readonly string $itemId,
        public readonly string $panelId,
        public readonly bool $rotate,
        public readonly int $x,
        public readonly int $y,
    ){
    }

    /**
     * @param array $payload
     * @return Used[]
     */
    public static function fromArray(array $payload): array {
        /** @var Used[] $unUsedItems */
        $unUsedItems = [];
        foreach ($payload as $data) {
            $unUsedItems[] = new Used(
                itemId: $data['item'],
                panelId: $data['panel'],
                rotate: filter_var($data['rotate'], FILTER_VALIDATE_BOOLEAN),
                x: $data['x'],
                y: $data['y'],
            );
        }
        return $unUsedItems;
    }
}