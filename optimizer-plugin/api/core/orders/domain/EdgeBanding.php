<?php

namespace OPTIMIZER\Api\core\orders\domain;

enum EdgeBanding: string {
    case GRUESO = 'grueso';
    case FINO = 'fino';
    case NONE = 'none';

    public static function fromString(?string $value): ?self {
        return match(strtolower($value)) {
            'grueso' => self::GRUESO,
            'fino' => self::FINO,
            default => self::NONE,
        };
    }
}