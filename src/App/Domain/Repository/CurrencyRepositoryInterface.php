<?php

declare(strict_types=1);

namespace App\Domain\Repository;

use App\Domain\Entity\Currency;
use App\Domain\Entity\HistoricalRate;
use App\Domain\ValueObject\CurrencyCode;

interface CurrencyRepositoryInterface
{
    /**
     * @return Currency[]
     */
    public function findCurrentRates(): array;

    /**
     * @return HistoricalRate[]
     */
    public function findHistoricalRates(CurrencyCode $currencyCode, \DateTimeImmutable $endDate, int $days = 14): array;

    /**
     * @return string[]
     */
    public function getSupportedCurrencies(): array;
}