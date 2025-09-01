<?php

declare(strict_types=1);

namespace App\Domain\Exception;

final class UnsupportedCurrencyException extends CurrencyException
{
    public static function forCode(string $code): self
    {
        return new self("Unsupported currency: {$code}");
    }
}