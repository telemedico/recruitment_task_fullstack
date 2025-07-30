<?php

declare(strict_types=1);

namespace App\Config;

class CurrencyConfig
{
    public const SUPPORTED_CURRENCIES = [
        'EUR' => [
            'buy_margin' => -0.15,
            'sell_margin' => 0.11,
            'supports_buy' => true,
            'name' => 'Euro'
        ],
        'USD' => [
            'buy_margin' => -0.15,
            'sell_margin' => 0.11,
            'supports_buy' => true,
            'name' => 'Dolar amerykański'
        ],
        'CZK' => [
            'buy_margin' => null,
            'sell_margin' => 0.20,
            'supports_buy' => false,
            'name' => 'Korona czeska'
        ],
        'IDR' => [
            'buy_margin' => null,
            'sell_margin' => 0.20,
            'supports_buy' => false,
            'name' => 'Rupia indonezyjska'
        ],
        'BRL' => [
            'buy_margin' => null,
            'sell_margin' => 0.20,
            'supports_buy' => false,
            'name' => 'Real brazylijski'
        ],
    ];
    public static function getSupportedCurrencies(): array
    {
        return array_keys(self::SUPPORTED_CURRENCIES);
    }

    public static function isSupported(string $currency): bool
    {
        return isset(self::SUPPORTED_CURRENCIES[$currency]);
    }

    public static function getCurrencyConfig(string $currency): ?array
    {
        return self::SUPPORTED_CURRENCIES[$currency] ?? null;
    }
}
