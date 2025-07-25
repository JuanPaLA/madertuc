<?php

namespace OPTIMIZER\Api\core\orders\domain;

class UnUsed {
	public readonly string $key;
    public function __construct(
        public readonly int $height,
        public readonly int $width,
        public readonly string $panelId,
        public readonly int $x,
        public readonly int $y,
    ) {
		$this->key = "{$this->panelId}_{$this->x}_{$this->y}";
    }


    /**
     * @param array $payload
     * @return UnUsed[]
     */
    public static function fromArray(array $payload): array {
        /** @var UnUsed[] $unUsedItems */
        $unUsedItems = [];
        foreach ($payload as $data) {
            $unUsedItems[] = new UnUsed(
                height: $data['height'],
                width: $data['width'],
                panelId: $data['panel'],
                x: $data['x'],
                y: $data['y'],
            );
        }
        return $unUsedItems;
    }
}