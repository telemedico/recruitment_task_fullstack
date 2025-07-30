<?php

declare(strict_types=1);

namespace App\Controller;

use App\Service\ExchangeRateService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\JsonResponse;

class ExchangeRateController extends AbstractController
{
    private ExchangeRateService $exchangeRateService;

    public function __construct(ExchangeRateService $exchangeRateService)
    {
        $this->exchangeRateService = $exchangeRateService;
    }

    public function getCurrentRates(): JsonResponse
    {
        try {
            $rates = $this->exchangeRateService->getCurrentRates();
            
            return new JsonResponse([
                'success' => true,
                'data' => $rates,
                'timestamp' => (new \DateTime())->format('Y-m-d H:i:s')
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'error' => 'Failed to fetch current exchange rates',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function getHistoricalRates(Request $request, string $currency): JsonResponse
    {
        try {
            $endDateString = $request->query->get('endDate');
            $endDate = null;
            
            if ($endDateString) {
                try {
                    $endDate = new \DateTime($endDateString);
                } catch (\Exception $e) {
                    return new JsonResponse([
                        'success' => false,
                        'error' => 'Invalid endDate format. Use YYYY-MM-DD format.'
                    ], Response::HTTP_BAD_REQUEST);
                }
            }

            $historicalRates = $this->exchangeRateService->getHistoricalRates(strtoupper($currency), $endDate);
            
            return new JsonResponse([
                'success' => true,
                'data' => [
                    'currency' => strtoupper($currency),
                    'endDate' => $endDate ? $endDate->format('Y-m-d') : (new \DateTime())->format('Y-m-d'),
                    'rates' => $historicalRates
                ]
            ]);
        } catch (\InvalidArgumentException $e) {
            return new JsonResponse([
                'success' => false,
                'error' => $e->getMessage()
            ], Response::HTTP_BAD_REQUEST);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'error' => 'Failed to fetch historical exchange rates',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function getSupportedCurrencies(): JsonResponse
    {
        try {
            $currencies = $this->exchangeRateService->getSupportedCurrencies();
            
            return new JsonResponse([
                'success' => true,
                'data' => $currencies
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'error' => 'Failed to fetch supported currencies',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
