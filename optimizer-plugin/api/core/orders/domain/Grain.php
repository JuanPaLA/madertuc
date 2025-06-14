<?php

namespace OPTIMIZER\Api\core\orders\domain;

enum Grain: string {
    case FIXED = 'fija';
    case FREE = 'libre';

    public static function fromString(string $value): self {
        return match(strtolower($value)) {
            'fija', 'fixed' => self::FIXED,
            default => self::FREE
        };
    }
}