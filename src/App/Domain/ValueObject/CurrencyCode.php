<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

final class CurrencyCode
{
    private string $code;
    private bool $isPremium;

    public function __construct(string $code, bool $isPremium = false)
    {
        $this->code = $code;
        $this->isPremium = $isPremium;
    }

    public function getValue(): string
    {
        return $this->code;
    }

    public function isPremium(): bool
    {
        return $this->isPremium;
    }

    public function equals(CurrencyCode $other): bool
    {
        return $this->code === $other->code;
    }

    public function __toString(): string
    {
        return $this->code;
    }
}