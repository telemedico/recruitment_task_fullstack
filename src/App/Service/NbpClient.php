<?php

namespace App\Service;

use GuzzleHttp\ClientInterface;
use GuzzleHttp\Exception\GuzzleException;
use Psr\Log\LoggerInterface;

class NbpClient
{
    private $client;
    private $logger;
    private const NBP_API_URL = 'https://api.nbp.pl/api/';

    public function __construct(ClientInterface $client, LoggerInterface $logger)
    {
        $this->client = $client;
        $this->logger = $logger;
    }

    public function fetchCurrentRates(): array
    {
        try {
            $response = $this->client->request('GET', self::NBP_API_URL . 'exchangerates/tables/A/?format=json');
            $data = json_decode($response->getBody()->getContents(), true);

            if (empty($data) || !isset($data[0]['rates'])) {
                throw new \Exception('Invalid response from NBP API');
            }

            return $data[0]['rates'];
        } catch (GuzzleException $e) {
            $this->logger->error('Failed to fetch current rates from NBP: ' . $e->getMessage());
            throw new \Exception('Failed to fetch rates from NBP');
        }
    }

    public function fetchHistory(string $currencyCode, string $endDate): array
    {
        $endDateTime = new \DateTime($endDate);
        $startDateTime = (clone $endDateTime)->modify('-14 days');
        
        $startDateStr = $startDateTime->format('Y-m-d');
        $endDateStr = $endDateTime->format('Y-m-d');

        $url = sprintf(
            '%sexchangerates/rates/A/%s/%s/%s/?format=json',
            self::NBP_API_URL,
            $currencyCode,
            $startDateStr,
            $endDateStr
        );

        try {
            $response = $this->client->request('GET', $url);
            $data = json_decode($response->getBody()->getContents(), true);

            if (empty($data) || !isset($data['rates'])) {
                throw new \Exception('Invalid response from NBP API for history');
            }

            return $data['rates'];
        } catch (GuzzleException $e) {
            $this->logger->error("Failed to fetch history for $currencyCode: " . $e->getMessage());
            throw new \Exception("Failed to fetch history for $currencyCode");
        }
    }
}
