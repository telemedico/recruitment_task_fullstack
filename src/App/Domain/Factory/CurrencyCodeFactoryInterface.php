<?php

declare(strict_types=1);

namespace App\Domain\Factory;

use App\Domain\ValueObject\CurrencyCode;

interface CurrencyCodeFactoryInterface
{
    public function create(string $code): CurrencyCode;
    public function getSupportedCurrencies(): array;
    public function isPremiumCurrency(string $code): bool;
}