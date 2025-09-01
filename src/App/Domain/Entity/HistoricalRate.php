<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\ExchangeRate;

final class HistoricalRate
{
    private \DateTimeImmutable $date;
    private ExchangeRate $nbpRate;
    private ?ExchangeRate $buyRate;
    private ExchangeRate $sellRate;

    public function __construct(
        \DateTimeImmutable $date,
        ExchangeRate $nbpRate,
        ?ExchangeRate $buyRate,
        ExchangeRate $sellRate
    ) {
        $this->date = $date;
        $this->nbpRate = $nbpRate;
        $this->buyRate = $buyRate;
        $this->sellRate = $sellRate;
    }

    public function getDate(): \DateTimeImmutable
    {
        return $this->date;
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

    public function toArray(): array
    {
        return [
            'date' => $this->date->format('Y-m-d'),
            'nbpRate' => $this->nbpRate->getValue(),
            'buyRate' => $this->buyRate?->getValue(),
            'sellRate' => $this->sellRate->getValue()
        ];
    }
}