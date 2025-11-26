<?php

namespace App\Service;

use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

class RateProvider
{
    private $nbpClient;
    private $calculator;
    private $cache;

    public function __construct(NbpClient $nbpClient, ExchangeRateCalculator $calculator, CacheInterface $cache)
    {
        $this->nbpClient = $nbpClient;
        $this->calculator = $calculator;
        $this->cache = $cache;
    }

    public function getCurrentRates(): array
    {
        return $this->cache->get('current_rates', function (ItemInterface $item) {
            $item->expiresAfter(3600);

            $nbpRates = $this->nbpClient->fetchCurrentRates();
            $supportedCurrencies = $this->calculator->getSupportedCurrencies();
            $result = [];

            foreach ($nbpRates as $rate) {
                if (in_array($rate['code'], $supportedCurrencies)) {
                    $calculated = $this->calculator->calculateRates($rate['code'], $rate['mid']);
                    $result[] = [
                        'currency' => $rate['code'],
                        'name' => $rate['currency'],
                        'mid' => $rate['mid'],
                        'buy' => $calculated['buy'],
                        'sell' => $calculated['sell'],
                    ];
                }
            }

            return $result;
        });
    }

    public function getHistory(string $currencyCode): array
    {
        $today = new \DateTime();
        $dateStr = $today->format('Y-m-d');
        $cacheKey = 'history_' . $currencyCode . '_' . $dateStr;

        return $this->cache->get($cacheKey, function (ItemInterface $item) use ($currencyCode, $dateStr) {
            $item->expiresAfter(3600); // Cache for 1 hour

            $nbpHistory = $this->nbpClient->fetchHistory($currencyCode, $dateStr);
            $result = [];

            foreach ($nbpHistory as $rate) {
                $calculated = $this->calculator->calculateRates($currencyCode, $rate['mid']);
                $result[] = [
                    'date' => $rate['effectiveDate'],
                    'mid' => $rate['mid'],
                    'buy' => $calculated['buy'],
                    'sell' => $calculated['sell'],
                ];
            }

            return $result;
        });
    }
}
