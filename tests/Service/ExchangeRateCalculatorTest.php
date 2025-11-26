<?php

namespace App\Tests\Service;

use App\Service\ExchangeRateCalculator;
use PHPUnit\Framework\TestCase;

class ExchangeRateCalculatorTest extends TestCase
{
    private $calculator;

    protected function setUp(): void
    {
        $this->calculator = new ExchangeRateCalculator();
    }

    public function testCalculateRatesEur()
    {
        $midRate = 4.5000;
        $rates = $this->calculator->calculateRates('EUR', $midRate);

        $this->assertEquals(4.3500, $rates['buy']); 
        $this->assertEquals(4.6100, $rates['sell']); 
    }

    public function testCalculateRatesUsd()
    {
        $midRate = 4.0000;
        $rates = $this->calculator->calculateRates('USD', $midRate);

        $this->assertEquals(3.8500, $rates['buy']);
        $this->assertEquals(4.1100, $rates['sell']); 
    }

    public function testCalculateRatesOther()
    {
        $midRate = 0.2000;
        $rates = $this->calculator->calculateRates('CZK', $midRate);

        $this->assertNull($rates['buy']);
        $this->assertEquals(0.4000, $rates['sell']);
    }
}
