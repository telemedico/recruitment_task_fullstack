<?php
namespace App\Controller;

use App\Service\RateService;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

class RateController
{
    private $svc;

    public function __construct(RateService $svc)
    {
        $this->svc = $svc;
    }

    public function rates(Request $req)
    {
        $date = new \DateTimeImmutable($req->query->get('date') ?? 'today');
        return new JsonResponse($this->svc->listForDate($date));
    }

    public function history($code, Request $req)
    {
        $date = new \DateTimeImmutable($req->query->get('date') ?? 'today');
        $days = (int)($req->query->get('days') ?? 14);
        return new JsonResponse($this->svc->history($code, $date, $days));
    }
}