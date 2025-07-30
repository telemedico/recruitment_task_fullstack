<?php

declare(strict_types=1);

namespace App\Tests\Service;

use App\Service\ExchangeRateService;
use PHPUnit\Framework\TestCase;

class ExchangeRateServiceTest extends TestCase
{
    private ExchangeRateService $service;

    protected function setUp(): void
    {
        $this->service = new ExchangeRateService();
    }

    public function testGetSupportedCurrencies(): void
    {
        $currencies = $this->service->getSupportedCurrencies();
        
        $this->assertIsArray($currencies);
        $this->assertContains('EUR', $currencies);
        $this->assertContains('USD', $currencies);
        $this->assertContains('CZK', $currencies);
        $this->assertContains('IDR', $currencies);
        $this->assertContains('BRL', $currencies);
        $this->assertCount(5, $currencies);
    }

    public function testGetCurrentRates(): void
    {
        $rates = $this->service->getCurrentRates();
        
        $this->assertIsArray($rates);
        
        if (!empty($rates)) {
            if (isset($rates['EUR'])) {
                $eurRate = $rates['EUR'];
                $this->assertIsArray($eurRate);
                $this->assertArrayHasKey('currency', $eurRate);
                $this->assertArrayHasKey('nbp_rate', $eurRate);
                $this->assertArrayHasKey('supports_buy', $eurRate);
                $this->assertArrayHasKey('sell_rate', $eurRate);
                
                $this->assertEquals('EUR', $eurRate['currency']);
                $this->assertTrue($eurRate['supports_buy']);
                $this->assertArrayHasKey('buy_rate', $eurRate);
                $this->assertIsFloat($eurRate['nbp_rate']);
                $this->assertIsFloat($eurRate['buy_rate']);
                $this->assertIsFloat($eurRate['sell_rate']);
                
                $this->assertEquals($eurRate['nbp_rate'] - 0.15, $eurRate['buy_rate']);
                $this->assertEquals($eurRate['nbp_rate'] + 0.11, $eurRate['sell_rate']);
            }
        }
    }

    public function testInvalidCurrencyThrowsException(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Unsupported currency: XXX');
        
        $this->service->getHistoricalRates('XXX');
    }

    public function testNBPApiReturnsRatesForEUR(): void
    {
        $service = new ExchangeRateService();
        $rates = $service->getHistoricalRates('EUR');

        $this->assertIsArray($rates);
        $this->assertNotEmpty($rates, 'Brak danych z API NBP');
        $first = $rates[0];
        $this->assertArrayHasKey('nbp_rate', $first);
        $this->assertIsFloat($first['nbp_rate']);
        $this->assertArrayHasKey('date', $first);
        $this->assertRegExp('/^\d{4}-\d{2}-\d{2}$/', $first['date']);
    }
}
