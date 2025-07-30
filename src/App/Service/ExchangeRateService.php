<?php

declare(strict_types=1);

namespace App\Service;

use App\Config\CurrencyConfig;
use Psr\Log\LoggerInterface;

class ExchangeRateService
{
    private const NBP_API_BASE_URL = 'https://api.nbp.pl/api/exchangerates';
    private const CACHE_TTL = 300;

    private ?LoggerInterface $logger;
    private array $cache = [];

    public function __construct(LoggerInterface $logger = null)
    {
        $this->logger = $logger;
    }

    public function getCurrentRates(): array
    {
        $rates = [];
        
        foreach (CurrencyConfig::getSupportedCurrencies() as $currency) {
            try {
                $nbpRate = $this->getNBPRate($currency);
                if ($nbpRate !== null) {
                    $rates[$currency] = $this->calculateExchangeOfficeRates($currency, $nbpRate);
                }
            } catch (\Exception $e) {
                if ($this->logger) {
                    $this->logger->error("Failed to get rate for {$currency}: " . $e->getMessage());
                }
            }
        }

        return $rates;
    }

    public function getHistoricalRates(string $currency, \DateTime $endDate = null): array
    {
        if (!CurrencyConfig::isSupported($currency)) {
            throw new \InvalidArgumentException("Unsupported currency: {$currency}");
        }

        try {
            if ($endDate !== null) {
                $end = clone $endDate;
                $start = (clone $endDate)->modify('-29 days');
                $url = sprintf(
                    '%s/rates/a/%s/%s/%s',
                    self::NBP_API_BASE_URL,
                    strtolower($currency),
                    $start->format('Y-m-d'),
                    $end->format('Y-m-d')
                );
            } else {
                $url = sprintf(
                    '%s/rates/a/%s/last/14',
                    self::NBP_API_BASE_URL,
                    strtolower($currency)
                );
            }

            $response = $this->makeHttpRequest($url);
            $data = json_decode($response, true);

            if (!isset($data['rates']) || !is_array($data['rates'])) {
                return [];
            }

            $historicalRates = [];
            foreach ($data['rates'] as $rateData) {
                $nbpRate = $rateData['mid'];
                $exchangeOfficeRates = $this->calculateExchangeOfficeRates($currency, $nbpRate);
                $exchangeOfficeRates['date'] = $rateData['effectiveDate'];
                $exchangeOfficeRates['nbp_rate'] = $nbpRate;
                $historicalRates[] = $exchangeOfficeRates;
            }

            usort($historicalRates, function ($a, $b) {
                return strcmp($a['date'], $b['date']);
            });

            if (count($historicalRates) > 14) {
                $historicalRates = array_slice($historicalRates, -14);
            }

            return $historicalRates;

        } catch (\Exception $e) {
            if ($this->logger) {
                $this->logger->error("Failed to get historical rates for {$currency}: " . $e->getMessage());
            }
            throw new \RuntimeException("Failed to fetch historical exchange rates");
        }
    }

    private function getNBPRate(string $currency): ?float
    {
        $cacheKey = 'nbp_rate_' . $currency;
        
        if (isset($this->cache[$cacheKey]) && 
            time() - $this->cache[$cacheKey]['timestamp'] < self::CACHE_TTL) {
            return $this->cache[$cacheKey]['rate'];
        }
        
        try {
            $url = sprintf('%s/rates/a/%s', self::NBP_API_BASE_URL, strtolower($currency));
            $response = $this->makeHttpRequest($url);
            $data = json_decode($response, true);

            if (isset($data['rates'][0]['mid'])) {
                $rate = (float) $data['rates'][0]['mid'];
                
                $this->cache[$cacheKey] = [
                    'rate' => $rate,
                    'timestamp' => time()
                ];
                
                return $rate;
            }

            if ($this->logger) {
                $this->logger->error("Unexpected response structure for {$currency}: " . json_encode($data));
            }
            
            return null;
        } catch (\Exception $e) {
            if ($this->logger) {
                $this->logger->error("Failed to get NBP rate for {$currency}: " . $e->getMessage());
            }
            return null;
        }
    }

    private function makeHttpRequest(string $url): string
    {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_USERAGENT, 'Exchange Office Application/1.0');
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        
        if ($error) {
            throw new \Exception("cURL Error: " . $error);
        }
        
        if ($httpCode !== 200) {
            throw new \Exception("HTTP Error: " . $httpCode);
        }
        
        if ($response === false) {
            throw new \Exception("Empty response from API");
        }
        
        return $response;
    }

    private function calculateExchangeOfficeRates(string $currency, float $nbpRate): array
    {
        $config = CurrencyConfig::getCurrencyConfig($currency);
        
        $result = [
            'currency' => $currency,
            'nbp_rate' => $nbpRate,
            'supports_buy' => $config['supports_buy']
        ];

        if ($config['supports_buy']) {
            $result['buy_rate'] = round($nbpRate + $config['buy_margin'], 4);
        }

        $result['sell_rate'] = round($nbpRate + $config['sell_margin'], 4);

        return $result;
    }

    public function getSupportedCurrencies(): array
    {
        return CurrencyConfig::getSupportedCurrencies();
    }
}
