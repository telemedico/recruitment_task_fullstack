<?php

declare(strict_types=1);

namespace App\Domain\Service;

use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\ExchangeRate;

interface RateCalculatorInterface
{
    public function calculateBuyRate(CurrencyCode $currencyCode, ExchangeRate $nbpRate): ?ExchangeRate;
    
    public function calculateSellRate(CurrencyCode $currencyCode, ExchangeRate $nbpRate): ExchangeRate;
}