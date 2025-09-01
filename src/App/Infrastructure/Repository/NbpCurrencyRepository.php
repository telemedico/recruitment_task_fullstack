<?php

declare(strict_types=1);

namespace App\Infrastructure\Repository;

use App\Domain\Entity\Currency;
use App\Domain\Entity\HistoricalRate;
use App\Domain\Repository\CurrencyRepositoryInterface;
use App\Domain\Service\RateCalculatorInterface;
use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\ExchangeRate;
use App\Domain\Factory\CurrencyCodeFactoryInterface;
use App\Infrastructure\Client\NbpApiClient;
use Psr\Cache\CacheItemPoolInterface;

final class NbpCurrencyRepository implements CurrencyRepositoryInterface
{
    private NbpApiClient $nbpClient;
    private RateCalculatorInterface $rateCalculator;
    private CacheItemPoolInterface $cache;
    private CurrencyCodeFactoryInterface $currencyCodeFactory;

    public function __construct(
        NbpApiClient $nbpClient,
        RateCalculatorInterface $rateCalculator,
        CacheItemPoolInterface $cache,
        CurrencyCodeFactoryInterface $currencyCodeFactory
    ) {
        $this->nbpClient = $nbpClient;
        $this->rateCalculator = $rateCalculator;
        $this->cache = $cache;
        $this->currencyCodeFactory = $currencyCodeFactory;
    }

    public function findCurrentRates(): array
    {
        $cacheItem = $this->cache->getItem('current_rates');
        
        if ($cacheItem->isHit()) {
            return $this->denormalizeCurrencies($cacheItem->get());
        }

        $data = $this->nbpClient->getCurrentRates();
        $currencies = [];
        $effectiveDate = new \DateTimeImmutable($data['effectiveDate']);

        foreach ($data['rates'] as $rateData) {
            try {
                $currencyCode = $this->currencyCodeFactory->create($rateData['code']);
            } catch (\Exception $e) {
                continue; // Skip unsupported currencies
            }

            $nbpRate = new ExchangeRate($rateData['mid']);
            $buyRate = $this->rateCalculator->calculateBuyRate($currencyCode, $nbpRate);
            $sellRate = $this->rateCalculator->calculateSellRate($currencyCode, $nbpRate);

            $currencies[] = new Currency(
                $currencyCode,
                $rateData['currency'],
                $nbpRate,
                $buyRate,
                $sellRate,
                $effectiveDate
            );
        }

        $serialized = array_map(fn(Currency $c) => $c->toArray(), $currencies);
        $cacheItem->set($serialized)->expiresAfter(3600);
        $this->cache->save($cacheItem);

        return $currencies;
    }

    public function findHistoricalRates(CurrencyCode $currencyCode, \DateTimeImmutable $endDate, int $days = 14): array
    {
        $cacheKey = sprintf('history_%s_%s_%d', $currencyCode->getValue(), $endDate->format('Y-m-d'), $days);
        $cacheItem = $this->cache->getItem($cacheKey);
        
        if ($cacheItem->isHit()) {
            return $this->denormalizeHistoricalRates($cacheItem->get());
        }

        $startDate = $endDate->sub(new \DateInterval("P{$days}D"));
        $data = $this->nbpClient->getHistoricalRates($currencyCode->getValue(), $startDate, $endDate);

        $rates = [];
        foreach ($data['rates'] as $rateData) {
            $date = new \DateTimeImmutable($rateData['effectiveDate']);
            $nbpRate = new ExchangeRate($rateData['mid']);
            $buyRate = $this->rateCalculator->calculateBuyRate($currencyCode, $nbpRate);
            $sellRate = $this->rateCalculator->calculateSellRate($currencyCode, $nbpRate);

            $rates[] = new HistoricalRate($date, $nbpRate, $buyRate, $sellRate);
        }

        $serialized = array_map(fn(HistoricalRate $r) => $r->toArray(), $rates);
        $cacheItem->set($serialized)->expiresAfter(86400);
        $this->cache->save($cacheItem);

        return $rates;
    }

    public function getSupportedCurrencies(): array
    {
        return $this->currencyCodeFactory->getSupportedCurrencies();
    }

    private function denormalizeCurrencies(array $data): array
    {
        return array_map(function (array $item) {
            return new Currency(
                $this->currencyCodeFactory->create($item['code']),
                $item['currency'],
                new ExchangeRate($item['nbpRate']),
                $item['buyRate'] ? new ExchangeRate($item['buyRate']) : null,
                new ExchangeRate($item['sellRate']),
                new \DateTimeImmutable($item['effectiveDate'])
            );
        }, $data);
    }

    private function denormalizeHistoricalRates(array $data): array
    {
        return array_map(function (array $item) {
            return new HistoricalRate(
                new \DateTimeImmutable($item['date']),
                new ExchangeRate($item['nbpRate']),
                $item['buyRate'] ? new ExchangeRate($item['buyRate']) : null,
                new ExchangeRate($item['sellRate'])
            );
        }, $data);
    }
}