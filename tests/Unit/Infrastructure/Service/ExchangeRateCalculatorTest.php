<?php

declare(strict_types=1);

namespace Tests\Unit\Infrastructure\Service;

use App\Domain\ValueObject\CurrencyCode;
use App\Domain\ValueObject\ExchangeRate;
use App\Infrastructure\Service\ExchangeRateCalculator;
use PHPUnit\Framework\TestCase;

class ExchangeRateCalculatorTest extends TestCase
{
    private ExchangeRateCalculator $calculator;

    protected function setUp(): void
    {
        $this->calculator = new ExchangeRateCalculator();
    }

    public function testCalculateBuyRateForPremiumCurrencies(): void
    {
        $eurCode = new CurrencyCode('EUR', true);
        $usdCode = new CurrencyCode('USD', true);
        $nbpRate = new ExchangeRate(4.0000);

        $eurBuyRate = $this->calculator->calculateBuyRate($eurCode, $nbpRate);
        $usdBuyRate = $this->calculator->calculateBuyRate($usdCode, $nbpRate);

        $this->assertEquals(3.8500, $eurBuyRate->getValue()); // 4.00 - 0.15
        $this->assertEquals(3.8500, $usdBuyRate->getValue()); // 4.00 - 0.15
    }

    public function testCalculateBuyRateForNonPremiumCurrencies(): void
    {
        $czkCode = new CurrencyCode('CZK', false);
        $nbpRate = new ExchangeRate(4.0000);

        $buyRate = $this->calculator->calculateBuyRate($czkCode, $nbpRate);

        $this->assertNull($buyRate);
    }

    public function testCalculateSellRateForPremiumCurrencies(): void
    {
        $eurCode = new CurrencyCode('EUR', true);
        $usdCode = new CurrencyCode('USD', true);
        $nbpRate = new ExchangeRate(4.0000);

        $eurSellRate = $this->calculator->calculateSellRate($eurCode, $nbpRate);
        $usdSellRate = $this->calculator->calculateSellRate($usdCode, $nbpRate);

        $this->assertEquals(4.1100, $eurSellRate->getValue()); // 4.00 + 0.11
        $this->assertEquals(4.1100, $usdSellRate->getValue()); // 4.00 + 0.11
    }

    public function testCalculateSellRateForNonPremiumCurrencies(): void
    {
        $czkCode = new CurrencyCode('CZK', false);
        $idrCode = new CurrencyCode('IDR', false);
        $brlCode = new CurrencyCode('BRL', false);
        $nbpRate = new ExchangeRate(4.0000);

        $czkSellRate = $this->calculator->calculateSellRate($czkCode, $nbpRate);
        $idrSellRate = $this->calculator->calculateSellRate($idrCode, $nbpRate);
        $brlSellRate = $this->calculator->calculateSellRate($brlCode, $nbpRate);

        $this->assertEquals(4.2000, $czkSellRate->getValue()); // 4.00 + 0.20
        $this->assertEquals(4.2000, $idrSellRate->getValue()); // 4.00 + 0.20
        $this->assertEquals(4.2000, $brlSellRate->getValue()); // 4.00 + 0.20
    }
}