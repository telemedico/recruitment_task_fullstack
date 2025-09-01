<?php

declare(strict_types=1);

namespace App\Domain\Constants;

final class CurrencyConstants
{
    public const NBP_API_BASE_URL = 'https://api.nbp.pl/api/exchangerates';
    public const BUY_MARGIN_PREMIUM = 0.15;
    public const SELL_MARGIN_PREMIUM = 0.11;
    public const SELL_MARGIN_REGULAR = 0.20;
}