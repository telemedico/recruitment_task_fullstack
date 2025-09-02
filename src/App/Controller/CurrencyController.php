<?php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpClient\HttpClient;

class CurrencyController
{
    #[Route('/api/rates', name: 'api_rates', methods: ['GET'])]
    public function getRates(): JsonResponse
    {
        $client = HttpClient::create();

        try {
            $response = $client->request('GET', 'https://api.nbp.pl/api/exchangerates/tables/A/?format=json');
            $data = $response->toArray()[0]['rates'] ?? [];

            $result = [];
            $currencies = ['EUR', 'USD', 'CZK', 'IDR', 'BRL'];

            foreach ($data as $rate) {
                if (in_array($rate['code'], $currencies)) {
                    $mid = $rate['mid'];
                    if (in_array($rate['code'], ['EUR', 'USD'])) {
                        $buy = round($mid - 0.15, 2);
                        $sell = round($mid + 0.11, 2);
                    } else {
                        $buy = null;
                        $sell = round($mid + 0.2, 2);
                    }

                    $result[] = [
                        'code' => $rate['code'],
                        'buy' => $buy,
                        'sell' => $sell,
                        'mid' => $mid
                    ];
                }
            }

            return new JsonResponse($result);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => 'Failed to fetch rates from NBP', 'message' => $e->getMessage()], 500);
        }
    }

    #[Route('/api/rates-history/{code}', name: 'api_rates_history', methods: ['GET'])]
    public function getRatesHistory(string $code): JsonResponse
    {
        $client = HttpClient::create();
        $to = (new \DateTime())->format('Y-m-d');
        $from = (new \DateTime())->modify('-14 days')->format('Y-m-d');

        try {
            $response = $client->request('GET', "https://api.nbp.pl/api/exchangerates/rates/A/{$code}/{$from}/{$to}/?format=json");
            $data = $response->toArray()['rates'] ?? [];

            $history = [];
            foreach ($data as $item) {
                $history[] = [
                    'date' => $item['effectiveDate'],
                    'mid' => $item['mid']
                ];
            }

            return new JsonResponse($history);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => "Failed to fetch history for {$code}", 'message' => $e->getMessage()], 500);
        }
    }

    #[Route('/api/setup-check', name: 'setupcheck', methods: ['GET'])]
    public function setupCheck(): JsonResponse
    {
        return new JsonResponse(['testParam' => 1]);
    }
}
