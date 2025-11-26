<?php

namespace App\Service;

class ExchangeRateCalculator
{
    private const SPREAD_BUY_EUR_USD = 0.15;
    private const SPREAD_SELL_EUR_USD = 0.11;
    private const SPREAD_SELL_OTHER = 0.20;

    private const CURRENCIES_EUR_USD = ['EUR', 'USD'];
    private const CURRENCIES_OTHER = ['CZK', 'IDR', 'BRL'];

    public function calculateRates(string $currencyCode, float $midRate): array
    {
        $currencyCode = strtoupper($currencyCode);

        if (in_array($currencyCode, self::CURRENCIES_EUR_USD)) {
            return [
                'buy' => round($midRate - self::SPREAD_BUY_EUR_USD, 4),
                'sell' => round($midRate + self::SPREAD_SELL_EUR_USD, 4),
            ];
        }

        if (in_array($currencyCode, self::CURRENCIES_OTHER)) {
            return [
                'buy' => null, 
                'sell' => round($midRate + self::SPREAD_SELL_OTHER, 4),
            ];
        }

        return [
            'buy' => null,
            'sell' => $midRate,
        ];
    }

    public function getSupportedCurrencies(): array
    {
        return array_merge(self::CURRENCIES_EUR_USD, self::CURRENCIES_OTHER);
    }
}
