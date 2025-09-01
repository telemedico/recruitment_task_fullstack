<?php

declare(strict_types=1);

namespace App\Domain\Factory;

use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\CurrencyDefinition;
use App\Domain\ValueObject\Currency\Euro;
use App\Domain\ValueObject\Currency\Usd;
use App\Domain\ValueObject\Currency\Czk;
use App\Domain\ValueObject\Currency\Idr;
use App\Domain\ValueObject\Currency\Brl;
use App\Domain\Exception\UnsupportedCurrencyException;

final class CurrencyCodeFactory implements CurrencyCodeFactoryInterface
{
    private array $supportedCurrencies;

    /**
     * @param CurrencyDefinition[] $supportedCurrencies
     */
    public function __construct(array $supportedCurrencies)
    {
        $this->supportedCurrencies = [];
        foreach ($supportedCurrencies as $currency) {
            $this->supportedCurrencies[$currency->getCode()] = $currency;
        }
    }

    public function create(string $code): CurrencyCode
    {
        $normalizedCode = strtoupper(trim($code));
        
        if (!array_key_exists($normalizedCode, $this->supportedCurrencies)) {
            throw new UnsupportedCurrencyException("Unsupported currency: {$code}");
        }
        
        $definition = $this->supportedCurrencies[$normalizedCode];
        return new CurrencyCode($normalizedCode, $definition->isPremium());
    }

    public function getSupportedCurrencies(): array
    {
        return array_keys($this->supportedCurrencies);
    }

    public function isPremiumCurrency(string $code): bool
    {
        $normalizedCode = strtoupper(trim($code));
        return isset($this->supportedCurrencies[$normalizedCode]) 
            ? $this->supportedCurrencies[$normalizedCode]->isPremium()
            : false;
    }
}