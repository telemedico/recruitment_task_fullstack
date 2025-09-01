<?php

declare(strict_types=1);

namespace App\Infrastructure\Client;

use App\Domain\Constants\CurrencyConstants;
use App\Domain\Exception\ExternalApiException;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

final class NbpApiClient
{

    private Client $httpClient;

    public function __construct(Client $httpClient)
    {
        $this->httpClient = $httpClient;
    }

    public function getCurrentRates(): array
    {
        try {
            $response = $this->httpClient->get(CurrencyConstants::NBP_API_BASE_URL . '/tables/A/?format=json');
            $data = json_decode($response->getBody()->getContents(), true);

            if (!$data || !isset($data[0]['rates'])) {
                throw ExternalApiException::nbpApiError('Invalid response structure for current rates');
            }

            return $data[0];
        } catch (GuzzleException $e) {
            throw ExternalApiException::nbpApiError('Failed to fetch current rates', $e);
        } catch (\JsonException $e) {
            throw ExternalApiException::nbpApiError('Invalid JSON response', $e);
        }
    }

    public function getHistoricalRates(string $currencyCode, \DateTimeImmutable $startDate, \DateTimeImmutable $endDate): array
    {
        try {
            $url = sprintf(
                '%s/rates/A/%s/%s/%s/?format=json',
                CurrencyConstants::NBP_API_BASE_URL,
                $currencyCode,
                $startDate->format('Y-m-d'),
                $endDate->format('Y-m-d')
            );

            $response = $this->httpClient->get($url);
            $data = json_decode($response->getBody()->getContents(), true);

            if (!$data || !isset($data['rates'])) {
                throw ExternalApiException::nbpApiError('Invalid response structure for historical rates');
            }

            return $data;
        } catch (GuzzleException $e) {
            throw ExternalApiException::nbpApiError("Failed to fetch historical rates for {$currencyCode}", $e);
        } catch (\JsonException $e) {
            throw ExternalApiException::nbpApiError('Invalid JSON response', $e);
        }
    }
}