<?php

declare(strict_types=1);

namespace App\Domain\Service;

use App\Domain\Entity\Currency;
use App\Domain\Entity\HistoricalRate;
use App\Domain\ValueObject\CurrencyCode;

interface CurrencyServiceInterface
{
    /**
     * @return Currency[]
     */
    public function getCurrentRates(): array;

    /**
     * @return array{currency: string, code: string, rates: HistoricalRate[]}
     */
    public function getHistoricalRates(CurrencyCode $currencyCode, \DateTimeImmutable $date): array;

    /**
     * @return string[]
     */
    public function getSupportedCurrencies(): array;
}