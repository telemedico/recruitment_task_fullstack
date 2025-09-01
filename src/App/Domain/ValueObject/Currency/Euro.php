<?php

declare(strict_types=1);

namespace App\Domain\ValueObject\Currency;

use App\Domain\ValueObject\CurrencyDefinition;

final class Euro extends CurrencyDefinition
{
    public function __construct()
    {
        parent::__construct('EUR', true);
    }
}