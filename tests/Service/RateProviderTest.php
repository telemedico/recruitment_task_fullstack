<?php

namespace App\Tests\Service;

use App\Service\ExchangeRateCalculator;
use App\Service\NbpClient;
use App\Service\RateProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

class RateProviderTest extends TestCase
{
    private $nbpClient;
    private $calculator;
    private $cache;
    private $rateProvider;

    protected function setUp(): void
    {
        $this->nbpClient = $this->createMock(NbpClient::class);
        $this->calculator = $this->createMock(ExchangeRateCalculator::class);
        $this->cache = $this->createMock(CacheInterface::class);

        $this->rateProvider = new RateProvider(
            $this->nbpClient,
            $this->calculator,
            $this->cache
        );
    }

    public function testGetCurrentRates()
    {
        $nbpRates = [
            ['code' => 'EUR', 'currency' => 'euro', 'mid' => 4.5],
            ['code' => 'USD', 'currency' => 'dolar', 'mid' => 4.0],
        ];

        $this->cache->method('get')
            ->willReturnCallback(function ($key, $callback) {
                $item = new class implements ItemInterface {
                    public function getKey(): string { return 'key'; }
                    public function get() { return null; }
                    public function isHit(): bool { return false; }
                    public function set($value): \Symfony\Contracts\Cache\ItemInterface { return $this; }
                    public function expiresAt($expiration): \Symfony\Contracts\Cache\ItemInterface { return $this; }
                    public function expiresAfter($time): \Symfony\Contracts\Cache\ItemInterface { return $this; }
                    public function tag($tags): \Symfony\Contracts\Cache\ItemInterface { return $this; }
                    public function getMetadata(): array { return []; }
                };
                return $callback($item);
            });

        $this->nbpClient->method('fetchCurrentRates')->willReturn($nbpRates);
        
        $this->calculator->method('getSupportedCurrencies')->willReturn(['EUR', 'USD']);
        $this->calculator->method('calculateRates')
            ->will($this->returnValueMap([
                ['EUR', 4.5, ['buy' => 4.35, 'sell' => 4.61]],
                ['USD', 4.0, ['buy' => 3.85, 'sell' => 4.11]],
            ]));

        $rates = $this->rateProvider->getCurrentRates();

        $this->assertCount(2, $rates);
        $this->assertEquals('EUR', $rates[0]['currency']);
        $this->assertEquals(4.35, $rates[0]['buy']);
        $this->assertEquals('USD', $rates[1]['currency']);
    }
}
