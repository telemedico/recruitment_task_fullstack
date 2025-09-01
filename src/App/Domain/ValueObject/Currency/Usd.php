<?php

declare(strict_types=1);

namespace App\Domain\ValueObject\Currency;

use App\Domain\ValueObject\CurrencyDefinition;

final class Usd extends CurrencyDefinition
{
    public function __construct()
    {
        parent::__construct('USD', true);
    }
}