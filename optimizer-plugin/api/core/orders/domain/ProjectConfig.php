<?php

namespace OPTIMIZER\Api\core\orders\domain;

class ProjectConfig {
    public function __construct(
        public readonly string $boardType,
        public readonly ?string $narrowBanding = null,
        public readonly ?string $broadBanding = null,
    ) {
    }

    public static function fromArray(array $data): self {
        if (!isset($data['board_configs'] )) {
            throw new \InvalidArgumentException("Invalid projetc config");
        }
        return new ProjectConfig(
            boardType: $data['board_configs']['type'],
            narrowBanding: $data['board_configs']['narrow_banding'] ?? null,
            broadBanding: $data['board_configs']['broad_banding'] ?? null
        );
    }
}