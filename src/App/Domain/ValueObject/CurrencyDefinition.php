<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

abstract class CurrencyDefinition
{
    private string $code;
    private bool $isPremium;

    public function __construct(string $code, bool $isPremium = false)
    {
        $this->code = $code;
        $this->isPremium = $isPremium;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function isPremium(): bool
    {
        return $this->isPremium;
    }
}