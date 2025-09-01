<?php

declare(strict_types=1);

namespace App\Application;

use App\Domain\Entity\Currency;
use App\Domain\Repository\CurrencyRepositoryInterface;
use App\Domain\Service\CurrencyServiceInterface;
use App\Domain\ValueObject\CurrencyCode;

final class CurrencyService implements CurrencyServiceInterface
{
    private CurrencyRepositoryInterface $currencyRepository;
    private ?array $currentRatesCache = null;
    private array $historicalRatesCache = [];

    public function __construct(CurrencyRepositoryInterface $currencyRepository)
    {
        $this->currencyRepository = $currencyRepository;
    }

    public function getCurrentRates(): array
    {
        if ($this->currentRatesCache === null) {
            $this->currentRatesCache = $this->currencyRepository->findCurrentRates();
        }
        
        return $this->currentRatesCache;
    }

    public function getHistoricalRates(CurrencyCode $currencyCode, \DateTimeImmutable $date): array
    {
        $cacheKey = $currencyCode->getValue() . '_' . $date->format('Y-m-d');
        
        if (!isset($this->historicalRatesCache[$cacheKey])) {
            $this->historicalRatesCache[$cacheKey] = $this->currencyRepository->findHistoricalRates($currencyCode, $date);
        }
        
        $rates = $this->historicalRatesCache[$cacheKey];
        
        $currencyName = $currencyCode->getValue();
        
        $currentRates = $this->getCurrentRates();
            foreach ($currentRates as $currency) {
                if ($currency->getCode()->equals($currencyCode)) {
                    $currencyName = $currency->getName();
                    break;
                }
            }

        return [
            'currency' => $currencyName,
            'code' => $currencyCode->getValue(),
            'rates' => $rates
        ];
    }

    public function getSupportedCurrencies(): array
    {
        return $this->currencyRepository->getSupportedCurrencies();
    }
}