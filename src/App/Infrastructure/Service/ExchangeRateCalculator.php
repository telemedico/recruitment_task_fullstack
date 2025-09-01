<?php

declare(strict_types=1);

namespace App\Infrastructure\Service;

use App\Domain\Constants\CurrencyConstants;
use App\Domain\Service\RateCalculatorInterface;
use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\ExchangeRate;

final class ExchangeRateCalculator implements RateCalculatorInterface
{

    public function calculateBuyRate(CurrencyCode $currencyCode, ExchangeRate $nbpRate): ?ExchangeRate
    {
        if (!$currencyCode->isPremium()) {
            return null;
        }

        return $nbpRate->subtract(CurrencyConstants::BUY_MARGIN_PREMIUM);
    }

    public function calculateSellRate(CurrencyCode $currencyCode, ExchangeRate $nbpRate): ExchangeRate
    {
        $margin = $currencyCode->isPremium() 
            ? CurrencyConstants::SELL_MARGIN_PREMIUM 
            : CurrencyConstants::SELL_MARGIN_REGULAR;

        return $nbpRate->add($margin);
    }
}