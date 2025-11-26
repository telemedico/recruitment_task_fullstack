<?php

namespace App\Controller\Api;

use App\Service\RateProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;


class ExchangeRateController extends AbstractController
{
    private $rateProvider;

    public function __construct(RateProvider $rateProvider)
    {
        $this->rateProvider = $rateProvider;
    }

    /**
     * @Route("/rates", name="api_rates", methods={"GET"})
     */
    public function getRates(): JsonResponse
    {
        try {
            $rates = $this->rateProvider->getCurrentRates();
            return $this->json($rates);
        } catch (\Exception $e) {
            return $this->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * @Route("/history/{currency}", name="api_history", methods={"GET"})
     */
    public function getHistory(string $currency): JsonResponse
    {
        try {
            $history = $this->rateProvider->getHistory($currency);
            return $this->json($history);
        } catch (\Exception $e) {
            return $this->json(['error' => $e->getMessage()], 500);
        }
    }
}
