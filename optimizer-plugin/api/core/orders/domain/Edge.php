<?php

namespace OPTIMIZER\Api\core\orders\domain;

enum Edge: string {
    case TOP = 'top';
    case BOTTOM = 'bottom';
    case LEFT = 'left';
    case RIGHT = 'right';

    public static function fromString(string $value): ?self {
        return match(strtolower($value)) {
            'top' => self::TOP,
            'bottom' => self::BOTTOM,
            'left' => self::LEFT,
            'right' => self::RIGHT,
            default => null,
        };
    }
}