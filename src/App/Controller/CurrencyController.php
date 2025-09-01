<?php

declare(strict_types=1);

namespace App\Controller;

use App\Application\CurrencyService;
use App\Application\CurrencyRequestValidator;
use App\Domain\Exception\CurrencyException;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

final class CurrencyController extends AbstractController
{
    private CurrencyService $currencyService;
    private CurrencyRequestValidator $validator;
    private LoggerInterface $logger;

    public function __construct(
        CurrencyService $currencyService,
        CurrencyRequestValidator $validator,
        LoggerInterface $logger
    ) {
        $this->currencyService = $currencyService;
        $this->validator = $validator;
        $this->logger = $logger;
    }

    public function getCurrentRates(): JsonResponse
    {
        try {
            $currencies = $this->currencyService->getCurrentRates();
            $data = array_map(fn($currency) => $currency->toArray(), $currencies);
            
            return new JsonResponse([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'count' => count($data),
                    'timestamp' => time(),
                    'cache_info' => 'Rates updated hourly'
                ]
            ]);
        } catch (CurrencyException $e) {
            return $this->createErrorResponse($e->getMessage(), Response::HTTP_BAD_REQUEST);
        } catch (\Exception $e) {
            $this->logger->error('Failed to fetch current rates', [
                'exception' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return $this->createErrorResponse('Internal server error', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function getHistoricalRates(Request $request): JsonResponse
    {
        try {
            $currencyCode = $this->validator->validateCurrencyCode($request->query->get('currency'));
            $date = $this->validator->validateDate($request->query->get('date'));

            $result = $this->currencyService->getHistoricalRates($currencyCode, $date);
            
            $result['rates'] = array_map(fn($rate) => $rate->toArray(), $result['rates']);

            return new JsonResponse([
                'success' => true,
                'data' => $result,
                'meta' => [
                    'rates_count' => count($result['rates']),
                    'timestamp' => time(),
                    'currency_code' => $result['code']
                ]
            ]);
        } catch (\InvalidArgumentException $e) {
            return $this->createErrorResponse($e->getMessage(), Response::HTTP_BAD_REQUEST);
        } catch (CurrencyException $e) {
            return $this->createErrorResponse($e->getMessage(), Response::HTTP_BAD_REQUEST);
        } catch (\Exception $e) {
            $this->logger->error('Failed to fetch historical rates', [
                'exception' => $e->getMessage(),
                'currency' => $request->query->get('currency'),
                'date' => $request->query->get('date')
            ]);
            return $this->createErrorResponse('Internal server error', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function getSupportedCurrencies(): JsonResponse
    {
        try {
            $currencies = $this->currencyService->getSupportedCurrencies();
            
            return new JsonResponse([
                'success' => true,
                'data' => $currencies,
                'meta' => [
                    'supported_count' => count($currencies),
                    'timestamp' => time()
                ]
            ]);
        } catch (\Exception $e) {
            $this->logger->error('Failed to fetch supported currencies', [
                'exception' => $e->getMessage()
            ]);
            return $this->createErrorResponse('Internal server error', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    private function createErrorResponse(string $message, int $statusCode): JsonResponse
    {
        return new JsonResponse([
            'success' => false,
            'error' => $message,
            'timestamp' => time()
        ], $statusCode);
    }
}