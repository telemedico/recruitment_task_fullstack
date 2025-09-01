<?php

declare(strict_types=1);

namespace App\Domain\Exception;

final class ExternalApiException extends CurrencyException
{
    public static function nbpApiError(string $message, ?\Throwable $previous = null): self
    {
        return new self("NBP API error: {$message}", 0, $previous);
    }
}