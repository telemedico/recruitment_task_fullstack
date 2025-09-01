<?php

declare(strict_types=1);

namespace App\Application;

use App\Domain\ValueObject\CurrencyCode;
use App\Domain\Factory\CurrencyCodeFactoryInterface;

final class CurrencyRequestValidator
{
    private CurrencyCodeFactoryInterface $currencyCodeFactory;

    public function __construct(CurrencyCodeFactoryInterface $currencyCodeFactory)
    {
        $this->currencyCodeFactory = $currencyCodeFactory;
    }

    public function validateCurrencyCode(?string $currencyCode): CurrencyCode
    {
        if (empty($currencyCode)) {
            throw new \InvalidArgumentException('Currency parameter is required');
        }

        return $this->currencyCodeFactory->create($currencyCode);
    }

    public function validateDate(?string $dateString): \DateTimeImmutable
    {
        if (empty($dateString)) {
            return new \DateTimeImmutable();
        }

        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateString)) {
            throw new \InvalidArgumentException('Date must be in YYYY-MM-DD format');
        }

        try {
            return new \DateTimeImmutable($dateString);
        } catch (\Exception $e) {
            throw new \InvalidArgumentException('Invalid date format', 0, $e);
        }
    }
}