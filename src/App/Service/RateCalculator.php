<?php
namespace App\Service;

class RateCalculator
{
    private $buyable = ['EUR','USD'];

    public function compute($code, $mid)
    {
        $code = strtoupper($code);
        if (in_array($code, $this->buyable, true)) {
            return ['buy' => round($mid - 0.15, 4), 'sell' => round($mid + 0.11, 4)];
        }
        return ['buy' => null, 'sell' => round($mid + 0.20, 4)];
    }
}