<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\ExchangeRate;

final class Currency
{
    private CurrencyCode $code;
    private string $name;
    private ExchangeRate $nbpRate;
    private ?ExchangeRate $buyRate;
    private ExchangeRate $sellRate;
    private \DateTimeImmutable $effectiveDate;

    public function __construct(
        CurrencyCode $code,
        string $name,
        ExchangeRate $nbpRate,
        ?ExchangeRate $buyRate,
        ExchangeRate $sellRate,
        \DateTimeImmutable $effectiveDate
    ) {
        $this->code = $code;
        $this->name = $name;
        $this->nbpRate = $nbpRate;
        $this->buyRate = $buyRate;
        $this->sellRate = $sellRate;
        $this->effectiveDate = $effectiveDate;
    }

    public function getCode(): CurrencyCode
    {
        return $this->code;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getNbpRate(): ExchangeRate
    {
        return $this->nbpRate;
    }

    public function getBuyRate(): ?ExchangeRate
    {
        return $this->buyRate;
    }

    public function getSellRate(): ExchangeRate
    {
        return $this->sellRate;
    }

    public function getEffectiveDate(): \DateTimeImmutable
    {
        return $this->effectiveDate;
    }

    public function isPremium(): bool
    {
        return $this->code->isPremium();
    }

    public function toArray(): array
    {
        return [
            'code' => $this->code->getValue(),
            'currency' => $this->name,
            'nbpRate' => $this->nbpRate->getValue(),
            'buyRate' => $this->buyRate?->getValue(),
            'sellRate' => $this->sellRate->getValue(),
            'effectiveDate' => $this->effectiveDate->format('Y-m-d')
        ];
    }
}